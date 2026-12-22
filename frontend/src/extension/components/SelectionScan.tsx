import { useEffect, useRef, useState } from 'react';

import { PopupResult } from '@/extension/components/PopupResult';
import { useLicense } from '@/features/license/context/useLicense';
import { postBatchScan } from '@/features/scanner/api/postBatchScan';
import { RiskBadge } from '@/features/scanner/components/RiskBadge';
import type { ScanData } from '@/features/scanner/schemas/scanResponse';
import { normalizeApiError } from '@/lib/api/errors';
import { getBrowserLocale } from '@/lib/i18n/locale';
import { localeStorage } from '@/lib/i18n/localeStorage';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  /**
   * Hands over the links once. A function rather than a list, so that no raw link is ever kept in
   * React props or state.
   */
  readonly takeLinks: () => string[];
  /** The most links this installation may scan at once. */
  readonly limit: number;
  readonly onSettled: () => void;
}

interface Outcome {
  readonly results: readonly ScanData[];
  /** Why some links have no result, in the words of the server. */
  readonly problem: string | null;
  readonly skipped: number;
}

/**
 * Scans several links from a selected text and shows them side by side, because a scam message can
 * put a genuine link next to a fake one. The riskiest one is opened first.
 */
export function SelectionScan({ takeLinks, limit, onSettled }: Props) {
  const { ensureReady } = useLicense();
  const { t } = useLocale();
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [opened, setOpened] = useState(0);
  const outcomeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const links = takeLinks();
    if (links.length === 0) {
      return;
    }
    void (async () => {
      const skipped = Math.max(0, links.length - limit);
      try {
        await ensureReady();
        const locale = (await localeStorage.get()) ?? getBrowserLocale();
        const { data } = await postBatchScan(links.slice(0, limit), { locale });
        const results = data.results.flatMap((item) => (item.status === 'COMPLETE' ? [item.result] : []));
        const failed = data.results.find((item) => item.status === 'FAILED');
        const highest = Math.max(...results.map((result) => result.score));
        setOpened(results.findIndex((result) => result.score === highest));
        setOutcome({ results, problem: failed?.error.message ?? null, skipped });
      } catch (error: unknown) {
        setOutcome({ results: [], problem: normalizeApiError(error).message, skipped: 0 });
      }
      onSettled();
    })();
  }, [ensureReady, limit, onSettled, takeLinks]);

  // The browser caps the popup's height, so the list starts below its edge.
  useEffect(() => {
    if (outcome !== null) {
      outcomeRef.current?.scrollIntoView({ block: 'start' });
    }
  }, [outcome]);

  if (outcome === null) {
    return null;
  }
  const shown = outcome.results[opened];

  return (
    <div ref={outcomeRef}>
      {outcome.problem !== null ? (
        <div role="alert" className="popup-error">
          <p>{outcome.problem}</p>
        </div>
      ) : null}
      {outcome.skipped > 0 ? (
        <p className="body-secondary mt-3 text-xs leading-5">
          {t('popup.selection.skipped', { limit, count: outcome.skipped })}
        </p>
      ) : null}
      {outcome.results.length > 0 ? (
        <ol className="mt-3 grid gap-2" aria-label={t('popup.selection.listLabel')}>
          {outcome.results.map((result, index) => (
            <li key={index}>
              <button
                type="button"
                aria-pressed={index === opened}
                onClick={() => setOpened(index)}
                className="popup-selection-link"
              >
                <span className="min-w-0 font-mono break-all">
                  {result.normalized.registrableDomain ?? t('nextSteps.summary.domainUnknown')}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <RiskBadge riskLevel={result.riskLevel} />
                  <span className="font-bold">{result.score}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : null}
      {shown ? <PopupResult key={opened} data={shown} /> : null}
    </div>
  );
}
