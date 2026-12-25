import {
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Link, useLocation } from 'react-router';

import { BusyButton } from '@/components/ui/BusyButton';
import { useLicense } from '@/features/license/context/useLicense';
import { AskFamily } from '@/features/family/AskFamily';
import { CallFamily } from '@/features/family/CallFamily';
import { FreeMailboxResult } from '@/features/scanner/components/FreeMailboxResult';
import { LinkChecklist } from '@/features/scanner/components/LinkChecklist';
import { MessageQuestions } from '@/features/scanner/components/MessageQuestions';
import { MessageSigns } from '@/features/scanner/components/MessageSigns';
import { MessagePhones } from '@/features/scanner/components/MessagePhones';
import { PasteButton } from '@/features/scanner/components/PasteButton';
import { PhoneResult } from '@/features/scanner/components/PhoneResult';
import { QrActionResult } from '@/features/scanner/components/QrActionResult';
import { QrReader, type QrReaderHandle, type ReadFrom } from '@/features/scanner/components/QrReader';
import { ScanResult } from '@/features/scanner/components/ScanResult';
import { TransferResult } from '@/features/scanner/components/TransferResult';
import { findLinks } from '@/features/scanner/findLinks';
import { helpPath } from '@/features/help/helpPart';
import { relatedScams } from '@/features/scams/relatedScam';
import { isMessage, readMessage, type MessageSign } from '@/features/scanner/messageSigns';
import { findCostlyNumbers, readPhoneNumber } from '@/features/scanner/phoneNumber';
import { readQrAction } from '@/features/scanner/qr/qrAction';
import { qrContent } from '@/features/scanner/qr/qrText';
import { readTransfer } from '@/features/scanner/qr/transferCode';
import { ScanMemoryContext } from '@/features/scanner/scanMemory';
import { EMPTY_VIEW, NOTICE_KEYS, type ScannerView } from '@/features/scanner/scannerView';
import { scanRequestSchema } from '@/features/scanner/schemas/scanRequest';
import { readSender } from '@/features/scanner/senderAddress';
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

/** Loaded with the same list, once a message has something to ask about. */
const MentionedSites = lazy(() =>
  import('@/features/official/MentionedSites').then(
    ({ MentionedSites }) => ({ default: MentionedSites }),
    () => ({ default: () => null }),
  ),
);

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
 * the visitor picks which. A phone number, a transfer code or a free mailbox is explained on the
 * spot. Text shared into the installed app from the system share sheet is scanned at once.
 * A scan started while the server sleeps runs by itself once the server is up.
 */
export function Scanner() {
  const { isLicensed } = useLicense();
  const isServerWaking = useServerWakingSince() !== null;
  const { t } = useLocale();
  const memory = useContext(ScanMemoryContext);
  const { key: visit, state: visitState } = useLocation();
  // Something new to try or to scan replaces what was kept, but not on the way back to it.
  const [kept] = useState(() => {
    const last = memory?.kept() ?? null;
    const isNew = hasPendingSharedLaunch() || (sampleOf(visitState) !== '' && last?.visit !== visit);
    return isNew ? null : last;
  });
  const { isPending, response, error, start, reset } = useLinkScan(kept?.response);
  const [view, setView] = useState<ScannerView>(() => {
    const text = sampleOf(visitState);
    const notice = hasPendingSharedLaunch() ? 'receiving' : text !== '' ? 'sample' : null;
    return kept?.view ?? { ...EMPTY_VIEW, text, notice };
  });
  const {
    text,
    message,
    phone,
    transfer,
    qrAction,
    freeMailbox,
    messageLinks,
    signs,
    isUnclear,
    quotes,
    messagePhones,
    clientError,
    notice,
  } = view;
  const qrReaderRef = useRef<QrReaderHandle>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messageLinksRef = useRef<HTMLParagraphElement>(null);

  const serverFieldError = error?.fieldErrors?.url ?? null;
  const resultRef = useReveal<HTMLDivElement>(response);
  const explainedRef = useReveal<HTMLDivElement>(phone ?? transfer ?? qrAction ?? freeMailbox);
  const unclearRef = useReveal<HTMLDivElement>(isUnclear);
  // Without a link to score, the signs are the answer.
  const signsRef = useReveal<HTMLDivElement>(notice === 'signsOnly' ? signs : null);
  // A problem with the link itself goes to its field instead.
  const alertRef = useReveal<HTMLDivElement>(serverFieldError === null ? error : null);
  // Down to the button, which is the next thing to press.
  const checklistRef = useReveal<HTMLDivElement>(messageLinks.length > 0 ? messageLinks : null);

  useEffect(() => memory?.keep({ visit, view, response }), [memory, visit, view, response]);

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

  const showNotice = useCallback(
    (next: ScannerView['notice']) => setView((current) => ({ ...current, notice: next })),
    [],
  );

  const submitText = useCallback(
    (submitted: string) => {
      const show = (found: Partial<ScannerView>) =>
        setView((current) => ({ ...EMPTY_VIEW, text: current.text, ...found }));

      const number = readPhoneNumber(submitted);
      const code = readTransfer(submitted);
      if (number !== null || code !== null) {
        show({ phone: number, transfer: code });
        return;
      }

      if (qrContent(submitted) === 'transfer') {
        show({ notice: 'qrTransfer' });
        return;
      }

      const links = findLinks(submitted);
      const sender = links.length === 0 ? readSender(submitted) : null;
      const url = sender === null ? (links[0] ?? '') : `https://${sender.domain}`;

      const inMessage = {
        message: submitted,
        ...readMessage(submitted),
        messagePhones: findCostlyNumbers(submitted),
      };
      if (sender?.isFreeMailbox) {
        show({ ...inMessage, freeMailbox: sender.domain });
        return;
      }

      if (links.length > 1) {
        // A scam message can put a genuine link first, so never pick one silently.
        show({ ...inMessage, messageLinks: links });
        return;
      }

      if (url === '' && inMessage.signs.length + inMessage.messagePhones.length > 0) {
        show({ ...inMessage, notice: 'signsOnly' });
        return;
      }

      if (url === '' && isMessage(submitted)) {
        show({ message: submitted, isUnclear: true });
        return;
      }

      const parsed = scanRequestSchema.safeParse({ url });
      if (!parsed.success) {
        const issue = parsed.error.issues[0]?.message;
        show({
          ...inMessage,
          clientError:
            url === '' && submitted.trim() !== '' ? 'scanner.noLink' : (issue ?? 'validation.generic'),
        });
        inputRef.current?.focus();
        return;
      }

      const pasted = submitted.trim();
      show({
        ...inMessage,
        text: parsed.data.url,
        notice:
          sender !== null
            ? 'sender'
            : /\s/.test(pasted)
              ? 'extracted'
              : unwrapLink(pasted) === pasted
                ? null
                : 'unwrapped',
      });
      void start(parsed.data.url);
    },
    [start],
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
        setView({ ...EMPTY_VIEW, text: result.text });
        submitText(result.text);
      } else if (result.kind === 'image') {
        showNotice(null);
        qrReaderRef.current?.readPicture(result.image);
      } else {
        showNotice(result.kind === 'missing' ? 'missing' : null);
      }
    });
    return () => {
      active = false;
    };
  }, [showNotice, submitText]);

  function handleChange(value: string) {
    reset();
    setView({ ...EMPTY_VIEW, text: value });
  }

  function handleRead(read: string, from: ReadFrom) {
    if (from === 'words') {
      handlePaste(read);
      setView((current) => (current.notice === 'signsOnly' ? current : { ...current, notice: 'imageText' }));
      return;
    }
    const content = qrContent(read);
    if (content === 'link') {
      handlePaste(read);
      showNotice('qrLink');
      return;
    }
    const code = readTransfer(read);
    if (code !== null) {
      setView({ ...EMPTY_VIEW, transfer: code });
    } else if (content === 'transfer') {
      showNotice('qrTransfer');
    } else {
      const action = readQrAction(read);
      if (action.kind === 'text' && isMessage(read)) {
        handlePaste(read);
        return;
      }
      const number = action.kind === 'call' ? readPhoneNumber(action.number) : null;
      setView({ ...EMPTY_VIEW, qrAction: action, phone: number });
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
  const helpLink = <Link to={helpPath(signs)}>{t('help.link')}</Link>;
  const payLink = <Link to="/pay">{t('pay.link')}</Link>;
  const stories = relatedScams(signs, quotes, message);
  const storyLink = (sign: MessageSign, name: string) => {
    const story = stories[sign];
    return story === undefined ? null : (
      <Link
        to={{ pathname: '/scams', hash: story }}
        aria-label={t('scanner.signs.storyNamed', { sign: name })}
        className="text-accent-strong font-bold underline underline-offset-4"
      >
        {t('scanner.signs.story')}
      </Link>
    );
  };

  const mentioned = (
    <Suspense>
      <MentionedSites message={message} />
    </Suspense>
  );
  const signsPanel =
    signs.length + messagePhones.length > 0 ? (
      <>
        <MessageSigns
          signs={signs}
          quotes={quotes}
          helpLink={helpLink}
          payLink={payLink}
          storyLink={storyLink}
        />
        <MessagePhones phones={messagePhones} />
        {/* A score comes with the same button. */}
        {response === null ? <CallFamily /> : null}
        {signs.length > 0 ? (
          <AskFamily signs={signs} story={signs.map((sign) => stories[sign]).find(Boolean)} />
        ) : null}
        {mentioned}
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
            onFail={(reason) => showNotice(reason === 'empty' ? 'pasteEmpty' : 'pasteBlocked')}
          />
        </div>

        {clientError ? (
          <p id={CLIENT_ERROR_ID} role="alert" className="text-danger mt-2 text-sm">
            {localizeValidationMessage(t, clientError)}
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

      {(clientError !== null || isUnclear) && text.trim() !== '' && text.length < 80 ? (
        <Suspense>
          <OfficialHint text={text} />
        </Suspense>
      ) : null}

      {isUnclear ? (
        <div ref={unclearRef} role="status" className="scroll-mb-24">
          <MessageQuestions
            payLink={payLink}
            scamsLink={<Link to="/scams">{t('scanner.unclear.scams')}</Link>}
          />
          <CallFamily />
          {mentioned}
        </div>
      ) : null}

      {phone !== null || transfer !== null || qrAction !== null || freeMailbox !== null ? (
        <div ref={explainedRef} role="status" className="scroll-mb-24">
          {qrAction !== null ? <QrActionResult action={qrAction} /> : null}
          {phone !== null ? <PhoneResult phone={phone} /> : null}
          {transfer !== null ? <TransferResult transfer={transfer} payLink={payLink} /> : null}
          {freeMailbox !== null ? <FreeMailboxResult domain={freeMailbox} /> : null}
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
          <LinkChecklist key={messageLinks.join('\n')} links={messageLinks} hasSigns={signs.length > 0} />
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
          <ScanResult data={response.data} signs={signsPanel} hasSigns={signs.length > 0} />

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
