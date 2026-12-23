import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Link, useLocation } from 'react-router';

import { BusyButton } from '@/components/ui/BusyButton';
import { useLicense } from '@/features/license/context/useLicense';
import { LinkChecklist } from '@/features/scanner/components/LinkChecklist';
import { MessageSigns } from '@/features/scanner/components/MessageSigns';
import { MessagePhones } from '@/features/scanner/components/MessagePhones';
import { PasteButton } from '@/features/scanner/components/PasteButton';
import { PhoneResult } from '@/features/scanner/components/PhoneResult';
import { QrReader, type QrReaderHandle, type ReadFrom } from '@/features/scanner/components/QrReader';
import { ScanResult } from '@/features/scanner/components/ScanResult';
import { findLinks } from '@/features/scanner/findLinks';
import { messageSigns, type MessageSign } from '@/features/scanner/messageSigns';
import { findCostlyNumbers, readPhoneNumber, type PhoneNumber } from '@/features/scanner/phoneNumber';
import { qrContent } from '@/features/scanner/qr/qrText';
import { scanRequestSchema } from '@/features/scanner/schemas/scanRequest';
import { unwrapLink } from '@/features/scanner/unwrapLink';
import { useLinkScan } from '@/features/scanner/useLinkScan';
import { useServerWakingSince } from '@/lib/api/serverWake';
import { localizeApiError, localizeValidationMessage } from '@/lib/i18n/messages';
import { useLocale } from '@/lib/i18n/useLocale';
import { useReveal } from '@/lib/utils/useReveal';
import { claimSharedLaunch, hasPendingSharedLaunch, startSharedLaunch } from '@/pwa/sharedLaunch';

/** Loaded when a name without a link is typed; most visits never need the list. */
const OfficialHint = lazy(() =>
  import('@/features/official/OfficialHint').then(
    ({ OfficialHint }) => ({ default: OfficialHint }),
    // Without a connection the message above has to do.
    () => ({ default: () => null }),
  ),
);

const NOTICE_KEYS = {
  receiving: 'scanner.shared.receiving',
  missing: 'scanner.shared.missing',
  unwrapped: 'scanner.unwrapped',
  extracted: 'scanner.message.oneLink',
  signsOnly: 'scanner.message.noLink',
  sample: 'scanner.sample',
  imageText: 'scanner.image.text',
  qrLink: 'scanner.qr.link',
  qrTransfer: 'scanner.qr.transfer',
  qrOther: 'scanner.qr.other',
  pasteEmpty: 'scanner.paste.empty',
  pasteBlocked: 'scanner.paste.blocked',
} as const;

const HINT_ID = 'scanner-url-hint';
const CLIENT_ERROR_ID = 'scanner-url-error';
const SERVER_FIELD_ERROR_ID = 'scanner-url-field-error';

/** The made-up message that a page such as the list of common scams wants to have tried. */
function sampleOf(state: unknown): string {
  const sample = (state as { sample?: unknown } | null)?.sample;
  return typeof sample === 'string' ? sample : '';
}

/**
 * The real scanner: one box for whatever arrived, plus a server-owned result. It takes
 * links, or a whole message to find them in; only links are ever sent, and with several
 * the visitor picks which. A phone number alone is explained on the spot. Text shared into the installed app from the system share sheet is scanned at once.
 * A scan started while the server sleeps runs by itself once the server is up.
 */
export function Scanner() {
  const { isLicensed } = useLicense();
  const isServerWaking = useServerWakingSince() !== null;
  const { t } = useLocale();
  const { isPending, response, error, start, reset } = useLinkScan();
  const sample = sampleOf(useLocation().state);
  const [text, setText] = useState(sample);
  const [phone, setPhone] = useState<PhoneNumber | null>(null);
  const [messageLinks, setMessageLinks] = useState<readonly string[]>([]);
  const [signs, setSigns] = useState<readonly MessageSign[]>([]);
  const [messagePhones, setMessagePhones] = useState<readonly PhoneNumber[]>([]);
  const [clientError, setClientError] = useState<string | null>(null);
  const [notice, setNotice] = useState<keyof typeof NOTICE_KEYS | null>(() =>
    hasPendingSharedLaunch() ? 'receiving' : sample !== '' ? 'sample' : null,
  );
  const qrReaderRef = useRef<QrReaderHandle>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messageLinksRef = useRef<HTMLParagraphElement>(null);

  const serverFieldError = error?.fieldErrors?.url ?? null;
  const resultRef = useReveal<HTMLDivElement>(response);
  const phoneRef = useReveal<HTMLDivElement>(phone);
  // Without a link to score, the signs are the answer.
  const signsRef = useReveal<HTMLDivElement>(notice === 'signsOnly' ? signs : null);
  // A problem with the link itself goes to its field instead.
  const alertRef = useReveal<HTMLDivElement>(serverFieldError === null ? error : null);
  // Down to the button, which is the next thing to press.
  const checklistRef = useReveal<HTMLDivElement>(messageLinks.length > 0 ? messageLinks : null);

  useEffect(() => {
    if (serverFieldError !== null) {
      inputRef.current?.focus();
    }
  }, [serverFieldError]);

  useEffect(() => {
    if (messageLinks.length > 0) {
      messageLinksRef.current?.focus({ preventScroll: true });
    }
  }, [messageLinks]);

  const submitText = useCallback(
    (submitted: string) => {
      const number = readPhoneNumber(submitted);
      setPhone(number);
      if (number !== null) {
        setClientError(null);
        setNotice(null);
        return;
      }

      const links = findLinks(submitted);
      const foundSigns = messageSigns(submitted);
      const phones = findCostlyNumbers(submitted);
      setSigns(foundSigns);
      setMessagePhones(phones);
      if (links.length > 1) {
        // A scam message can put a genuine link first, so never pick one silently.
        setMessageLinks(links);
        return;
      }

      if (links.length === 0 && (foundSigns.length > 0 || phones.length > 0)) {
        setNotice('signsOnly');
        return;
      }

      const parsed = scanRequestSchema.safeParse({ url: links[0] ?? '' });
      if (!parsed.success) {
        const issue = parsed.error.issues[0]?.message;
        setClientError(
          links.length === 0 && submitted.trim() !== ''
            ? t('scanner.noLink')
            : localizeValidationMessage(t, issue),
        );
        inputRef.current?.focus();
        return;
      }

      setText(parsed.data.url);
      const pasted = submitted.trim();
      setNotice(/\s/.test(pasted) ? 'extracted' : unwrapLink(pasted) === pasted ? null : 'unwrapped');
      setClientError(null);
      void start(parsed.data.url);
    },
    [start, t],
  );

  // Choosing LinkSentry in the share sheet is the request to scan.
  useEffect(() => {
    const shared = startSharedLaunch();
    if (shared === null) {
      return undefined;
    }
    let active = true;
    void shared.then((result) => {
      if (!active || !claimSharedLaunch()) {
        return;
      }
      if (result.kind === 'text') {
        setNotice(null);
        setText(result.text);
        submitText(result.text);
      } else if (result.kind === 'image') {
        setNotice(null);
        qrReaderRef.current?.readPicture(result.image);
      } else {
        setNotice(result.kind === 'missing' ? 'missing' : null);
      }
    });
    return () => {
      active = false;
    };
  }, [submitText]);

  function handleChange(value: string) {
    reset();
    setText(value);
    setPhone(null);
    setMessageLinks([]);
    setSigns([]);
    setMessagePhones([]);
    setClientError(null);
    setNotice(null);
  }

  function handleRead(read: string, from: ReadFrom) {
    if (from === 'words') {
      setText(read);
      submitText(read);
      setNotice((current) => (current === 'signsOnly' ? current : 'imageText'));
      return;
    }
    const content = qrContent(read);
    if (content === 'link') {
      setText(read);
      submitText(read);
      setNotice('qrLink');
    } else {
      setNotice(content === 'transfer' ? 'qrTransfer' : 'qrOther');
    }
  }

  function handlePaste(pasted: string) {
    handleChange(pasted);
    submitText(pasted);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter also confirms a word in some ways of typing Vietnamese, and Shift+Enter starts a line.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      // Closes the on-screen keyboard, which would cover the result.
      inputRef.current?.blur();
    }
    if (!isPending) {
      submitText(text);
    }
  }

  const activeErrorId =
    clientError !== null ? CLIENT_ERROR_ID : serverFieldError !== null ? SERVER_FIELD_ERROR_ID : null;
  const describedBy = activeErrorId === null ? HINT_ID : HINT_ID + ' ' + activeErrorId;
  const helpLink = <Link to="/help">{t('help.link')}</Link>;

  const signsPanel =
    signs.length + messagePhones.length > 0 ? (
      <>
        <MessageSigns signs={signs} helpLink={helpLink} />
        <MessagePhones phones={messagePhones} />
      </>
    ) : null;

  return (
    <section className="scanner-panel surface-panel p-4 sm:p-7" aria-labelledby="scanner-heading">
      <h2 id="scanner-heading" className="sr-only">
        {t('scanner.formTitle')}
      </h2>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="scanner-url" className="ui-label sm:text-base">
          {t('scanner.label')}
        </label>
        <textarea
          id="scanner-url"
          name="url"
          ref={inputRef}
          rows={2}
          enterKeyHint="go"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={text}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          aria-describedby={describedBy}
          aria-invalid={activeErrorId !== null}
          placeholder={t('scanner.placeholder')}
          className="ui-input scanner-input mt-2 px-4 py-3 text-base leading-6"
        />
        <p id={HINT_ID} className="body-muted mt-1.5 text-xs leading-5 sm:text-sm">
          {t('scanner.hint')}
        </p>

        <div className="mt-3 flex flex-wrap gap-2.5 *:max-sm:flex-1">
          <BusyButton
            type="submit"
            isBusy={isPending}
            className="ui-button ui-button-primary min-h-12 px-8 text-base"
          >
            {isPending ? t(isServerWaking ? 'server.waiting' : 'scanner.analyzing') : t('scanner.submit')}
          </BusyButton>
          <PasteButton
            onPaste={handlePaste}
            onFail={(reason) => setNotice(reason === 'empty' ? 'pasteEmpty' : 'pasteBlocked')}
          />
        </div>

        {clientError ? (
          <p id={CLIENT_ERROR_ID} role="alert" className="text-danger mt-2 text-sm">
            {clientError}
          </p>
        ) : null}

        {notice ? (
          <p role="status" className="body-secondary mt-2 text-sm leading-6">
            {t(NOTICE_KEYS[notice])}
          </p>
        ) : null}

        {/* Reading a code starts over, so what was typed or shown before goes away. */}
        <QrReader ref={qrReaderRef} onStart={() => handleChange('')} onRead={handleRead} />

        {isPending && isServerWaking ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p role="status" className="text-content-primary text-sm font-bold">
              {t('scanner.queued')}
            </p>
            <button
              type="button"
              onClick={() => {
                reset();
                inputRef.current?.focus();
              }}
              className="ui-button ui-button-secondary"
            >
              {t('scanner.cancel')}
            </button>
          </div>
        ) : null}
      </form>

      {clientError !== null && text.trim() !== '' && text.length < 80 ? (
        <Suspense>
          <OfficialHint text={text} />
        </Suspense>
      ) : null}

      {phone !== null ? (
        <div ref={phoneRef} role="status">
          <PhoneResult phone={phone} />
        </div>
      ) : null}

      {messageLinks.length > 0 ? (
        <div ref={checklistRef} className="border-border-default mt-6 scroll-mb-4 border-t pt-5">
          <p
            ref={messageLinksRef}
            tabIndex={-1}
            className="text-content-primary mb-4 text-sm leading-6 outline-none"
          >
            {t('scanner.message.manyLinks', { count: messageLinks.length })}
          </p>
          <LinkChecklist key={messageLinks.join('\n')} links={messageLinks} />
        </div>
      ) : null}

      {/* Below the list, or a phone would show the signs but not the button that checks the links. */}
      {response === null ? <div ref={signsRef}>{signsPanel}</div> : null}

      {error !== null ? (
        <div ref={alertRef} role="alert" className="ui-alert mt-5 scroll-mb-24 p-4">
          <p className="text-sm font-bold">{localizeApiError(t, error)}</p>
          {serverFieldError !== null ? (
            <p id={SERVER_FIELD_ERROR_ID} className="mt-1 text-sm opacity-90">
              {localizeValidationMessage(t, serverFieldError)}
            </p>
          ) : null}
          {error.code === 'ANONYMOUS_TRIAL_EXHAUSTED' ? (
            <Link
              to="/license"
              className="text-accent-strong mt-3 inline-flex py-0.5 text-sm font-bold underline"
            >
              {t('scanner.trialResultLink')}
            </Link>
          ) : null}
        </div>
      ) : null}

      {response !== null ? (
        <div ref={resultRef} className="mt-6">
          {/* The page scrolls to the score, so the signs stand below it to be seen. */}
          <ScanResult data={response.data} signs={signsPanel} />

          <p className="body-muted mt-4 text-xs leading-5">
            {isLicensed && response.data.scanId ? (
              <>
                <Link
                  to={'/scans/' + encodeURIComponent(response.data.scanId)}
                  className="text-accent-strong text-sm font-bold underline underline-offset-4"
                >
                  {t('scanner.savedResultLink')}
                </Link>{' '}
                {t('scanner.savedResultDescription')}
              </>
            ) : (
              <>
                {t('scanner.trialResult')}{' '}
                <Link to="/license" className="text-accent-strong font-bold underline underline-offset-4">
                  {t('scanner.trialResultLink')}
                </Link>
              </>
            )}
            {' · '}
            {t('scanner.engineVersion', { version: response.meta.engineVersion })}
          </p>
        </div>
      ) : null}
    </section>
  );
}
