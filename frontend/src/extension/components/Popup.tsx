import { useCallback, useEffect, useRef, useState } from 'react';

import { getActiveTabUrl } from '@/extension/lib/activeTabUrl';
import { takePendingLinks } from '@/extension/lib/pendingLinkScan';
import { LanguageSwitcher } from '@/extension/components/LanguageSwitcher';
import { PopupResult } from '@/extension/components/PopupResult';
import { SelectionScan } from '@/extension/components/SelectionScan';
import { ServerWakeNotice } from '@/components/layout/ServerWakeNotice';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher';
import { LicenseStatusCard } from '@/features/license/components/LicenseStatusCard';
import { useLicense } from '@/features/license/context/useLicense';
import { TIER_LIMITS } from '@/features/license/tiers';
import { postScan } from '@/features/scanner/api/postScan';
import { FreeMailboxResult } from '@/features/scanner/components/FreeMailboxResult';
import { MessagePhones } from '@/features/scanner/components/MessagePhones';
import { SitesToAsk } from '@/features/official/MentionedSites';
import { OFFICIAL_SITES, type OfficialSite } from '@/features/official/officialSites';
import { helpPath } from '@/features/help/helpPart';
import type { RelatedScams } from '@/features/scams/relatedScam';
import { MessageQuestions } from '@/features/scanner/components/MessageQuestions';
import { MessageSigns } from '@/features/scanner/components/MessageSigns';
import { TransferResult } from '@/features/scanner/components/TransferResult';
import type { MessageSign } from '@/features/scanner/messageSigns';
import { readPhoneNumber, type PhoneNumber } from '@/features/scanner/phoneNumber';
import { readTransfer } from '@/features/scanner/qr/transferCode';
import type { ScanResponse } from '@/features/scanner/schemas/scanResponse';
import { normalizeApiError, type NormalizedApiError } from '@/lib/api/errors';
import { buildOfficialWebAppUrl, env } from '@/lib/config/env';
import type { Translate } from '@/lib/i18n/LocaleContext';
import { getBrowserLocale, type Locale } from '@/lib/i18n/locale';
import { localeStorage } from '@/lib/i18n/localeStorage';
import { localizeApiError } from '@/lib/i18n/messages';
import { useLocale } from '@/lib/i18n/useLocale';

const STATUS_ID = 'popup-tab-status';
const TITLE_ID = 'popup-title';

type TabPhase = 'checking' | 'ready' | 'unsupported';

/** What the shown result belongs to: the active tab, or what was chosen from the right-click menu. */
type ScanSource = 'tab' | 'link' | 'sender' | 'selection';

/** Status lines for a right-click choice, while it is scanned and once it is done. */
const CHOICE_STATUS = {
  link: { pending: 'popup.status.linkScanning', done: 'popup.status.linkResult' },
  sender: { pending: 'popup.status.senderScanning', done: 'popup.status.senderResult' },
  selection: { pending: 'popup.status.selectionScanning', done: 'popup.status.selectionResult' },
} as const;

function statusText(t: Translate, phase: TabPhase): string {
  if (phase === 'checking') {
    return t('popup.status.checking');
  }
  return phase === 'ready' ? t('popup.status.ready') : t('popup.status.unsupported');
}

/**
 * The extension popup classifies the active tab on open, then re-reads and
 * submits it only after an explicit click. When it was opened from the
 * right-click menu instead, it takes the parked links once (see
 * pendingLinkScan.ts) and scans them straight away, since choosing that menu
 * item is the explicit request.
 *
 * No URL is ever put in React state: only a `ready`/`unsupported`
 * classification and the result's source are. Raw URL data is held only inside
 * the submitting function while the direct request is in flight; it is never
 * put in React or TanStack Query state, satisfying the
 * never-render/never-persist requirement in docs/SECURITY_BOUNDARY.md.
 */
export function Popup() {
  const { ensureReady, accessTier, isLoading: isLicenseLoading } = useLicense();
  const { locale, t } = useLocale();
  const [tabPhase, setTabPhase] = useState<TabPhase>('checking');
  const scanButtonRef = useRef<HTMLButtonElement>(null);
  const [isPending, setIsPending] = useState(false);
  const [scanSource, setScanSource] = useState<ScanSource>('tab');
  const [scanResponse, setScanResponse] = useState<ScanResponse | null>(null);
  const [apiError, setApiError] = useState<NormalizedApiError | null>(null);
  const [webAppConfigError, setWebAppConfigError] = useState(false);
  const [isSelectionEmpty, setIsSelectionEmpty] = useState(false);
  const [isMessage, setIsMessage] = useState(false);
  const [signs, setSigns] = useState<readonly MessageSign[]>([]);
  const [stories, setStories] = useState<RelatedScams>({});
  const [sites, setSites] = useState<readonly OfficialSite[]>([]);
  const [phones, setPhones] = useState<readonly PhoneNumber[]>([]);
  const [sender, setSender] = useState<string | null>(null);
  const [paymentCode, setPaymentCode] = useState<string | null>(null);
  const selectionLinksRef = useRef<readonly string[]>([]);

  /**
   * Reads one URL and submits it, recording only the outcome. `readUrl` returns
   * null when the tab turned out to be unsupported.
   */
  const submitScan = useCallback(
    async (readUrl: () => Promise<string | null>, requestLocale: Locale, source: ScanSource) => {
      setScanSource(source);
      setIsSelectionEmpty(false);
      setIsPending(true);
      setScanResponse(null);
      setApiError(null);

      try {
        const url = await readUrl();
        if (url === null) {
          setTabPhase('unsupported');
          return;
        }

        await ensureReady();
        setScanResponse(await postScan(url, { locale: requestLocale }));
      } catch (error) {
        setApiError(normalizeApiError(error));
      } finally {
        setIsPending(false);
      }
    },
    [ensureReady],
  );

  // What was chosen from the right-click menu. The stored language is read
  // directly because the locale context may not have loaded it yet, and the
  // server localizes the findings it returns.
  useEffect(() => {
    void takePendingLinks().then(async (pending) => {
      if (pending === null) {
        return;
      }
      const [first, ...others] = pending.urls;
      setSigns(pending.signs);
      setStories(pending.stories);
      setSites(OFFICIAL_SITES.filter(({ id }) => pending.sites.includes(id)));
      setPhones(pending.phones.map(readPhoneNumber).filter((phone) => phone !== null));
      setSender(pending.sender);
      setPaymentCode(pending.code);
      setIsMessage(pending.isMessage);
      if (first === undefined) {
        setIsSelectionEmpty(true);
      } else if (others.length > 0) {
        selectionLinksRef.current = pending.urls;
        setIsPending(true);
        setScanSource('selection');
      } else {
        const requestLocale = (await localeStorage.get()) ?? getBrowserLocale();
        await submitScan(async () => first, requestLocale, pending.sender === null ? 'link' : 'sender');
      }
    });
  }, [submitScan]);

  const takeSelectionLinks = useCallback(() => {
    const links = selectionLinksRef.current;
    selectionLinksRef.current = [];
    return links;
  }, []);
  const finishSelection = useCallback(() => setIsPending(false), []);

  useEffect(() => {
    let cancelled = false;
    void getActiveTabUrl().then(({ scannable }) => {
      if (cancelled) {
        return;
      }
      if (scannable) {
        setTabPhase('ready');
      } else {
        setTabPhase('unsupported');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keyboard users land on the primary action as soon as it exists, and get
  // focus back on it after any attempt settles — mirroring Scanner.tsx, there
  // is no input field here for a server error to blame instead.
  useEffect(() => {
    if (tabPhase === 'ready') {
      // Without scrolling: what the right-click menu asked for may already be on screen.
      scanButtonRef.current?.focus({ preventScroll: true });
    }
  }, [tabPhase]);

  const hasSigns = signs.length + phones.length > 0;
  const isExplained = isSelectionEmpty && (sender !== null || paymentCode !== null);
  const isUnclear = isSelectionEmpty && isMessage && !hasSigns && !isExplained;
  const transfer = paymentCode === null ? null : readTransfer(paymentCode);
  const hasOutcome =
    !isPending &&
    (scanResponse !== null || apiError !== null || scanSource === 'selection' || hasSigns || isExplained);
  useEffect(() => {
    if (hasOutcome) {
      scanButtonRef.current?.focus({ preventScroll: true });
    }
  }, [hasOutcome, scanResponse, apiError]);

  async function handleScan() {
    if (tabPhase !== 'ready' || isPending) {
      return;
    }

    setSigns([]);
    setStories({});
    setSites([]);
    setPhones([]);
    setSender(null);
    setPaymentCode(null);
    await submitScan(
      async () => {
        const lookup = await getActiveTabUrl();
        return lookup.scannable ? lookup.url : null;
      },
      locale,
      'tab',
    );
  }

  function openWebApp(pathname: Parameters<typeof buildOfficialWebAppUrl>[1]) {
    const url = buildOfficialWebAppUrl(env.webAppUrl, pathname);
    if (url === null) {
      setWebAppConfigError(true);
      return;
    }

    setWebAppConfigError(false);
    void chrome.tabs.create({ url });
  }

  const payLink = (
    <button type="button" onClick={() => openWebApp('/pay')}>
      {t('pay.link')}
    </button>
  );
  const canScan = tabPhase === 'ready' && !isPending;
  const choice =
    scanSource === 'selection' || (scanSource !== 'tab' && (isPending || scanResponse !== null))
      ? scanSource
      : null;
  const statusMessage = isSelectionEmpty
    ? t(
        isExplained
          ? 'popup.status.selectionExplained'
          : hasSigns
            ? 'popup.status.selectionSigns'
            : 'popup.status.selectionEmpty',
      )
    : choice !== null
      ? t(CHOICE_STATUS[choice][isPending ? 'pending' : 'done'])
      : statusText(t, tabPhase);

  return (
    <main className="popup-shell">
      <section className="popup-command-deck" aria-labelledby={TITLE_ID}>
        <header className="popup-brand">
          <span className="popup-brand-mark-wrap" aria-hidden="true">
            <img src="./icons/logo-mark.png" alt="" className="popup-brand-mark" />
          </span>
          <div className="popup-brand-copy">
            <p className="popup-eyebrow">
              {t(
                isSelectionEmpty
                  ? 'popup.eyebrow.selection'
                  : choice === null
                    ? 'popup.eyebrow'
                    : `popup.eyebrow.${choice}`,
              )}
            </p>
            <h1 id={TITLE_ID}>{t('popup.title')}</h1>
          </div>
          <div className="popup-controls">
            <ThemeSwitcher />
            <LanguageSwitcher />
          </div>
        </header>

        <p
          id={STATUS_ID}
          role="status"
          aria-live="polite"
          className="popup-tab-status"
          data-phase={
            isExplained
              ? 'ready'
              : isSelectionEmpty
                ? 'unsupported'
                : choice !== null
                  ? isPending
                    ? 'checking'
                    : 'ready'
                  : tabPhase
          }
        >
          <span aria-hidden="true" className="popup-status-dot" />
          {statusMessage}
        </p>
      </section>

      <ServerWakeNotice />

      <div className="popup-actions">
        <button
          ref={scanButtonRef}
          type="button"
          onClick={() => void handleScan()}
          disabled={!canScan}
          aria-describedby={STATUS_ID}
          className="popup-primary-action"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
            <path d="M12 3v3m0 12v3M3 12h3m12 0h3m-3.64-6.36-2.12 2.12M8.76 15.24l-2.12 2.12m0-11.72 2.12 2.12m6.48 7.48 2.12 2.12" />
            <circle cx="12" cy="12" r="3.5" />
          </svg>
          <span>
            {isPending
              ? t('popup.scan.button.scanning')
              : scanResponse && scanSource === 'tab'
                ? t('popup.scan.button.scanAgain')
                : t('popup.scan.button.scan')}
          </span>
        </button>
      </div>

      <div>
        {webAppConfigError ? (
          <div role="alert" className="popup-error">
            <p>{t('popup.web.configError')}</p>
          </div>
        ) : apiError ? (
          <div role="alert" className="popup-error">
            <p>{localizeApiError(t, apiError)}</p>
          </div>
        ) : null}

        {signs.length > 0 ? (
          <MessageSigns
            signs={signs}
            storyLink={(sign, name) => {
              const story = stories[sign];
              return story === undefined ? null : (
                <button
                  type="button"
                  onClick={() => openWebApp(`/scams#${story}`)}
                  aria-label={t('scanner.signs.storyNamed', { sign: name })}
                  className="text-accent-strong font-bold underline underline-offset-4"
                >
                  {t('scanner.signs.story')}
                </button>
              );
            }}
            payLink={payLink}
            helpLink={
              <button type="button" onClick={() => openWebApp(helpPath(signs))}>
                {t('help.link')}
              </button>
            }
          />
        ) : null}

        <MessagePhones phones={phones} />

        {isUnclear ? (
          <MessageQuestions
            titleAs="h2"
            payLink={payLink}
            scamsLink={
              <button type="button" onClick={() => openWebApp('/scams')}>
                {t('scanner.unclear.scams')}
              </button>
            }
          />
        ) : null}

        {signs.length + phones.length > 0 || isUnclear ? <SitesToAsk sites={sites} titleAs="h2" /> : null}

        {transfer !== null ? (
          <TransferResult transfer={transfer} titleAs="h2" payLink={payLink} />
        ) : paymentCode !== null ? (
          <p className="surface-inset mt-5 p-4 text-sm leading-6">{t('scanner.qr.transfer')}</p>
        ) : null}

        {sender === null ? null : isSelectionEmpty ? (
          <FreeMailboxResult domain={sender} titleAs="h2" />
        ) : (
          <p className="body-secondary my-4 text-sm leading-6">{t('scanner.sender.scanned')}</p>
        )}

        {scanSource === 'selection' && !isLicenseLoading ? (
          <SelectionScan
            takeLinks={takeSelectionLinks}
            limit={TIER_LIMITS[accessTier ?? 'FREE'].batch}
            onSettled={finishSelection}
            hasSigns={signs.length > 0}
          />
        ) : null}

        {scanResponse ? <PopupResult data={scanResponse.data} hasSigns={signs.length > 0} /> : null}
      </div>

      <div className="popup-links">
        <button type="button" onClick={() => openWebApp('')} className="popup-web-action">
          <span>{t('popup.web.open')}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
            <path d="M14 5h5v5M19 5l-8 8M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
          </svg>
        </button>

        <button type="button" onClick={() => openWebApp('/history')} className="popup-web-action">
          <span>{t('popup.history.open')}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
            <circle cx="12" cy="12" r="8" />
            <path d="M12 7v5l3 2" />
          </svg>
        </button>
      </div>
      <p className="body-secondary mt-2 text-xs leading-5">{t('popup.history.description')}</p>

      <section className="popup-license-panel" aria-label={t('popup.license.panelLabel')}>
        <LicenseStatusCard variant="compact" />
      </section>
    </main>
  );
}
