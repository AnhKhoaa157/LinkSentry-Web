import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router';

import { BusyButton } from '@/components/ui/BusyButton';
import { useLicense } from '@/features/license/context/useLicense';
import { postScan } from '@/features/scanner/api/postScan';
import { BatchScanner } from '@/features/scanner/components/BatchScanner';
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
import type { ScanResponse } from '@/features/scanner/schemas/scanResponse';
import { unwrapLink } from '@/features/scanner/unwrapLink';
import { normalizeApiError, type NormalizedApiError } from '@/lib/api/errors';
import { useServerWakingSince } from '@/lib/api/serverWake';
import { localizeApiError, localizeValidationMessage } from '@/lib/i18n/messages';
import { useLocale } from '@/lib/i18n/useLocale';
import { claimSharedLaunch, hasPendingSharedLaunch, startSharedLaunch } from '@/pwa/sharedLaunch';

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

function displayMessage(t: ReturnType<typeof useLocale>['t'], error: NormalizedApiError): string {
  return localizeApiError(t, error);
}

/** The made-up message that a page such as the list of common scams wants to have tried. */
function sampleOf(state: unknown): string {
  const sample = (state as { sample?: unknown } | null)?.sample;
  return typeof sample === 'string' ? sample : '';
}

/**
 * The real scanner: a validated text form plus a server-owned result. It takes a
 * link, or a whole message to find the links in; only links are ever sent. A phone
 * number alone is explained on the spot. Text
 * shared into the installed app from the system share sheet is scanned at once.
 * A scan started while the server sleeps runs by itself once the server is up.
 */
export function Scanner() {
  const { isLicensed, ensureReady } = useLicense();
  const isServerWaking = useServerWakingSince() !== null;
  const { locale, t } = useLocale();
  const sample = sampleOf(useLocation().state);
  const [url, setUrl] = useState(sample);
  const [phone, setPhone] = useState<PhoneNumber | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isBatchPending, setIsBatchPending] = useState(false);
  const [scannerMode, setScannerMode] = useState<'single' | 'batch'>('single');
  const [messageLinks, setMessageLinks] = useState<readonly string[]>([]);
  const [signs, setSigns] = useState<readonly MessageSign[]>([]);
  const [scanResponse, setScanResponse] = useState<ScanResponse | null>(null);
  const [apiError, setApiError] = useState<NormalizedApiError | null>(null);
  const [notice, setNotice] = useState<keyof typeof NOTICE_KEYS | null>(() =>
    hasPendingSharedLaunch() ? 'receiving' : sample !== '' ? 'sample' : null,
  );
  const [messagePhones, setMessagePhones] = useState<readonly PhoneNumber[]>([]);
  const qrReaderRef = useRef<QrReaderHandle>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const signsRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const messageLinksRef = useRef<HTMLParagraphElement>(null);
  const batchRef = useRef<HTMLDivElement>(null);
  const activeScanRef = useRef<AbortController | null>(null);

  const serverFieldError = apiError?.fieldErrors?.url ?? null;

  useEffect(() => {
    if (serverFieldError !== null) {
      urlInputRef.current?.focus();
    }
  }, [serverFieldError]);

  // Without a link to score, the signs are the answer, and on a phone they start below the fold.
  useEffect(() => {
    if (notice === 'signsOnly') {
      signsRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [notice, signs]);

  useEffect(() => {
    if (phone !== null) {
      phoneRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [phone]);

  // On a phone the message starts at the bottom edge. A problem with the link itself goes to its field.
  useEffect(() => {
    if (apiError !== null && serverFieldError === null) {
      alertRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [apiError, serverFieldError]);

  // On most screens the score starts below the fold.
  useEffect(() => {
    if (scanResponse !== null) {
      resultRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [scanResponse]);

  useEffect(() => {
    if (messageLinks.length > 0) {
      messageLinksRef.current?.focus({ preventScroll: true });
      // Down to the button, which is the next thing to press.
      batchRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [messageLinks]);

  // A scan still waiting for the server must not use up quota once nobody can see its result.
  useEffect(() => () => activeScanRef.current?.abort(), []);

  const submitText = useCallback(
    (text: string) => {
      const number = readPhoneNumber(text);
      setPhone(number);
      if (number !== null) {
        setClientError(null);
        setNotice(null);
        return;
      }

      const links = findLinks(text);
      const foundSigns = messageSigns(text);
      setSigns(foundSigns);
      const phones = findCostlyNumbers(text);
      setMessagePhones(phones);
      if (links.length > 1) {
        // A scam message can put a genuine link first, so never pick one silently.
        setMessageLinks(links);
        setScannerMode('batch');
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
          links.length === 0 && text.trim() !== ''
            ? t('scanner.noLink')
            : localizeValidationMessage(t, issue),
        );
        urlInputRef.current?.focus();
        return;
      }

      const scan = new AbortController();
      activeScanRef.current = scan;
      setUrl(parsed.data.url);
      const pasted = text.trim();
      setNotice(/\s/.test(pasted) ? 'extracted' : unwrapLink(pasted) === pasted ? null : 'unwrapped');
      setClientError(null);
      setIsPending(true);
      setScanResponse(null);
      setApiError(null);
      void (async () => {
        try {
          await ensureReady();
          const response = await postScan(parsed.data.url, { locale, signal: scan.signal });
          if (scan.signal.aborted) {
            return;
          }
          setScanResponse(response);
        } catch (error: unknown) {
          if (scan.signal.aborted) {
            return;
          }
          setApiError(normalizeApiError(error));
        }
        setIsPending(false);
      })();
    },
    [ensureReady, locale, t],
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
        setUrl(result.text);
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

  function cancelScan() {
    activeScanRef.current?.abort();
    setIsPending(false);
  }

  function handleChange(value: string) {
    cancelScan();
    setUrl(value);
    setPhone(null);
    setSigns([]);
    setMessagePhones([]);
    setClientError(null);
    setScanResponse(null);
    setApiError(null);
    setNotice(null);
  }

  function handleRead(text: string, from: ReadFrom) {
    if (from === 'words') {
      setUrl(text);
      submitText(text);
      setNotice((current) => (current === 'signsOnly' ? current : 'imageText'));
      return;
    }
    const content = qrContent(text);
    if (content === 'link') {
      setUrl(text);
      submitText(text);
      setNotice('qrLink');
    } else {
      setNotice(content === 'transfer' ? 'qrTransfer' : 'qrOther');
    }
  }

  function handlePaste(text: string) {
    handleChange(text);
    submitText(text);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      // Closes the on-screen keyboard, which would cover the result.
      urlInputRef.current?.blur();
    }
    submitText(url);
  }

  const activeErrorId =
    clientError !== null ? CLIENT_ERROR_ID : serverFieldError !== null ? SERVER_FIELD_ERROR_ID : null;
  const describedBy = activeErrorId === null ? HINT_ID : HINT_ID + ' ' + activeErrorId;
  const helpLink = <Link to="/help">{t('help.link')}</Link>;

  return (
    <section className="scanner-panel surface-panel overflow-hidden" aria-labelledby="scanner-heading">
      <div className="scanner-panel__header border-border-default border-b px-5 py-5 sm:px-7 sm:py-6">
        <h2 id="scanner-heading" className="section-title text-content-primary">
          {t('scanner.formTitle')}
        </h2>
        <p id={HINT_ID} className="body-secondary mt-2 max-w-2xl text-sm leading-6">
          {t('scanner.hint')}
        </p>
      </div>

      <div className="p-5 sm:p-7">
        <div
          role="group"
          aria-label={t('scanner.modeLabel')}
          className="surface-inset mb-6 inline-flex flex-wrap gap-1 p-1"
        >
          <button
            type="button"
            aria-pressed={scannerMode === 'single'}
            disabled={isPending || isBatchPending}
            onClick={() => setScannerMode('single')}
            className={
              scannerMode === 'single'
                ? 'bg-accent-soft text-accent-strong rounded-full px-4 py-2 text-sm font-bold'
                : 'text-content-secondary hover:text-content-primary rounded-full px-4 py-2 text-sm font-bold'
            }
          >
            {t('scanner.mode.single')}
          </button>
          <button
            type="button"
            aria-pressed={scannerMode === 'batch'}
            disabled={isPending || isBatchPending}
            onClick={() => setScannerMode('batch')}
            className={
              scannerMode === 'batch'
                ? 'bg-accent-soft text-accent-strong rounded-full px-4 py-2 text-sm font-bold'
                : 'text-content-secondary hover:text-content-primary rounded-full px-4 py-2 text-sm font-bold'
            }
          >
            {t('scanner.mode.batch')}
          </button>
        </div>

        <div hidden={scannerMode !== 'single'}>
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="scanner-url" className="ui-label">
              {t('scanner.label')}
            </label>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                id="scanner-url"
                name="url"
                ref={urlInputRef}
                type="text"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={url}
                onChange={(event) => handleChange(event.target.value)}
                aria-describedby={describedBy}
                aria-invalid={activeErrorId !== null}
                placeholder={t('scanner.placeholder')}
                className="ui-input min-w-0 flex-1 px-3.5 py-3 font-mono text-sm"
              />
              <BusyButton
                type="submit"
                isBusy={isPending}
                className="ui-button ui-button-primary shrink-0 px-6"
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
                    cancelScan();
                    urlInputRef.current?.focus();
                  }}
                  className="ui-button ui-button-secondary"
                >
                  {t('scanner.cancel')}
                </button>
              </div>
            ) : null}
          </form>

          {phone !== null ? (
            <div ref={phoneRef} role="status">
              <PhoneResult phone={phone} />
            </div>
          ) : null}

          {scannerMode === 'single' && !scanResponse ? (
            <div ref={signsRef}>
              <MessageSigns signs={signs} helpLink={helpLink} />
              <MessagePhones phones={messagePhones} />
            </div>
          ) : null}

          {apiError ? (
            <div ref={alertRef} role="alert" className="ui-alert mt-5 scroll-mb-24 p-4">
              <p className="text-sm font-bold">{displayMessage(t, apiError)}</p>
              {serverFieldError ? (
                <p id={SERVER_FIELD_ERROR_ID} className="mt-1 text-sm opacity-90">
                  {localizeValidationMessage(t, serverFieldError)}
                </p>
              ) : null}
              {apiError.code === 'ANONYMOUS_TRIAL_EXHAUSTED' ? (
                <Link
                  to="/license"
                  className="text-accent-strong mt-3 inline-flex py-0.5 text-sm font-bold underline"
                >
                  {t('scanner.trialResultLink')}
                </Link>
              ) : null}
            </div>
          ) : null}

          {scanResponse ? (
            <div ref={resultRef} className="border-border-default mt-8 border-t">
              {/* The page scrolls to the score, so the signs stand below it to be seen. */}
              <ScanResult
                data={scanResponse.data}
                signs={
                  signs.length + messagePhones.length > 0 ? (
                    <>
                      <MessageSigns signs={signs} helpLink={helpLink} />
                      <MessagePhones phones={messagePhones} />
                    </>
                  ) : null
                }
              />

              <div className="border-border-default mt-6 border-t pt-4">
                {isLicensed && scanResponse.data.scanId ? (
                  <>
                    <Link
                      to={'/scans/' + encodeURIComponent(scanResponse.data.scanId)}
                      className="text-accent-strong text-sm font-bold underline underline-offset-4"
                    >
                      {t('scanner.savedResultLink')}
                    </Link>
                    <p className="body-muted mt-1 text-xs">{t('scanner.savedResultDescription')}</p>
                  </>
                ) : (
                  <>
                    <p className="body-muted text-xs">{t('scanner.trialResult')}</p>
                    <Link
                      to="/license"
                      className="text-accent-strong mt-1 inline-flex py-0.5 text-sm font-bold underline underline-offset-4"
                    >
                      {t('scanner.trialResultLink')}
                    </Link>
                  </>
                )}
                <p className="body-muted mt-3 text-xs">
                  {t('scanner.engineVersion', { version: scanResponse.meta.engineVersion })}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div hidden={scannerMode !== 'batch'}>
          <div ref={batchRef} className="scroll-mb-4">
            {messageLinks.length > 0 ? (
              <p
                ref={messageLinksRef}
                tabIndex={-1}
                className="surface-inset text-content-primary mb-5 p-4 text-sm leading-6"
              >
                {t('scanner.message.manyLinks', { count: messageLinks.length })}
              </p>
            ) : null}
            <BatchScanner
              key={messageLinks.join('\n')}
              initialInput={messageLinks.join('\n')}
              onPendingChange={setIsBatchPending}
            />
          </div>
          {/* Below the form, or a phone would show the signs but not the button that checks the links. */}
          {scannerMode === 'batch' ? (
            <>
              <MessageSigns signs={signs} helpLink={helpLink} />
              <MessagePhones phones={messagePhones} />
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
