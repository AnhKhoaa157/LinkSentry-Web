import { useContext, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';

import { BusyButton } from '@/components/ui/BusyButton';
import { LinkText } from '@/components/ui/LinkText';
import { useLicense } from '@/features/license/context/useLicense';
import { TIER_LIMITS } from '@/features/license/tiers';
import { rememberChecks } from '@/features/recent/recentChecks';
import { postBatchScan } from '@/features/scanner/api/postBatchScan';
import { buildBatchScanCsv, shouldStopBatchAfter } from '@/features/scanner/batchScan';
import { FindingsList } from '@/features/scanner/components/FindingsList';
import { RiskBadge } from '@/features/scanner/components/RiskBadge';
import { recommendedActionKey } from '@/features/scanner/recommendedAction';
import { ScanMemoryContext } from '@/features/scanner/scanMemory';
import { scanRequestSchema } from '@/features/scanner/schemas/scanRequest';
import type { ScanData } from '@/features/scanner/schemas/scanResponse';
import { fromApiError, normalizeApiError, type NormalizedApiError } from '@/lib/api/errors';
import { useServerWakingSince } from '@/lib/api/serverWake';
import { localizeApiError, localizeValidationMessage } from '@/lib/i18n/messages';
import { useLocale } from '@/lib/i18n/useLocale';

type Outcome =
  | { readonly status: 'complete'; readonly result: ScanData }
  | { readonly status: 'failed'; readonly error: NormalizedApiError }
  | { readonly status: 'scanning' | 'skipped' };

interface Props {
  /** Distinct links, such as those found in a pasted message. */
  readonly links: readonly string[];
  /** Whether something else in the message stood out. */
  readonly hasSigns?: boolean;
}

/** Why the server would refuse a link, so that it costs no free scan. */
function problemOf(link: string): string | null {
  const parsed = scanRequestSchema.safeParse({ url: link });
  return parsed.success ? null : (parsed.error.issues[0]?.message ?? 'validation.generic');
}

/**
 * Several links, of which the visitor ticks the ones to check, because each costs a scan. The
 * backend takes a limited number at a time; what is left over is ticked for the next round.
 */
export function LinkChecklist({ links, hasSigns = false }: Props) {
  const memory = useContext(ScanMemoryContext);
  const { accessTier, ensureReady } = useLicense();
  const isServerWaking = useServerWakingSince() !== null;
  const limit = TIER_LIMITS[accessTier ?? 'FREE'].batch;
  const { locale, t } = useLocale();
  const [outcomes, setOutcomes] = useState<ReadonlyMap<string, Outcome>>(
    () =>
      new Map(
        links.flatMap((link) => {
          const result = memory?.checked(link);
          return result === undefined ? [] : [[link, { status: 'complete', result }]];
        }),
      ),
  );
  /** Null until the visitor changes a tick, and again after each round. */
  const [picked, setPicked] = useState<readonly string[] | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isStopped, setIsStopped] = useState(false);
  const activeRequestRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const hintId = useId();

  useEffect(() => () => activeRequestRef.current?.abort(), []);

  // On most screens the results start above or below what is in view.
  const hasResults = outcomes.size > 0 && !isPending;
  useEffect(() => {
    if (hasResults) {
      listRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [hasResults]);

  const valid = links.filter((link) => problemOf(link) === null);
  const open = valid.filter((link) => outcomes.get(link)?.status !== 'complete');
  const chosen = picked ?? open.slice(0, limit);
  const results = links.flatMap((link) => {
    const outcome = outcomes.get(link);
    return outcome?.status === 'complete' ? [outcome.result] : [];
  });

  function report(entries: Iterable<readonly [string, Outcome]>) {
    setOutcomes((current) => new Map([...current, ...entries]));
  }

  function toggle(link: string) {
    setPicked(chosen.includes(link) ? chosen.filter((other) => other !== link) : [...chosen, link]);
  }

  async function check() {
    // In the order of the message, whatever the order of the ticks.
    const urls = open.filter((link) => chosen.includes(link));
    if (urls.length === 0) {
      return;
    }
    const controller = new AbortController();
    activeRequestRef.current = controller;
    setIsPending(true);
    setIsStopped(false);
    report(urls.map((url) => [url, { status: 'scanning' }]));

    try {
      await ensureReady();
      const { results: items } = (await postBatchScan(urls, { locale, signal: controller.signal })).data;
      if (controller.signal.aborted) {
        return;
      }
      const indices = new Set(items.map((item) => item.index));
      if (items.length !== urls.length || urls.some((_, index) => !indices.has(index))) {
        throw new Error('The batch API returned an incomplete result list.');
      }

      report(
        items.map((item) => [
          urls[item.index] ?? '',
          item.status === 'COMPLETE'
            ? { status: 'complete', result: item.result }
            : item.status === 'FAILED'
              ? { status: 'failed', error: fromApiError(item.error) }
              : { status: 'skipped' },
        ]),
      );
      const done = items.flatMap((item) => (item.status === 'COMPLETE' ? [item] : []));
      rememberChecks(done.map(({ result }) => result));
      done.forEach(({ index, result }) => memory?.keepChecked(urls[index] ?? '', result));
      setIsStopped(
        items.some(
          (item) =>
            item.status === 'SKIPPED' ||
            (item.status === 'FAILED' && shouldStopBatchAfter(fromApiError(item.error))),
        ),
      );
    } catch (error: unknown) {
      const normalized = normalizeApiError(error);
      report(urls.map((url) => [url, { status: 'failed', error: normalized }]));
      setIsStopped(true);
    }
    setPicked(null);
    setIsPending(false);
  }

  function downloadCsv() {
    const csv = buildBatchScanCsv(results, {
      input: t('scanner.batch.csv.input'),
      riskLevel: t('scanner.batch.csv.riskLevel'),
      score: t('scanner.batch.csv.score'),
      findings: t('scanner.batch.csv.findings'),
      analyzedAt: t('scanner.batch.csv.analyzedAt'),
    });
    const blobUrl = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = 'linksentry-batch-' + new Date().toISOString().slice(0, 10) + '.csv';
    anchor.hidden = true;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 0);
  }

  return (
    <div className="space-y-4">
      <p role="status" className="body-secondary text-sm not-empty:mb-4">
        {isPending || outcomes.size > 0
          ? t('scanner.batch.resultsSummary', { completed: results.length, total: valid.length })
          : null}
      </p>
      {isStopped ? (
        <p role="alert" className="ui-alert p-4 text-sm">
          {t('scanner.batch.stopped')}
        </p>
      ) : null}

      <ol ref={listRef} className="space-y-2.5" aria-label={t('scanner.batch.label')} aria-busy={isPending}>
        {links.map((link) => {
          const problem = problemOf(link);
          const outcome = outcomes.get(link);
          const result = outcome?.status === 'complete' ? outcome.result : null;
          const isPicked = chosen.includes(link);
          return (
            <li key={link} className="surface-inset min-w-0 px-4 py-2">
              <div className="flex flex-wrap items-center justify-between gap-x-3">
                {result !== null || problem !== null ? (
                  <p className="body-secondary min-w-0 flex-1 basis-40 py-2.5 font-mono text-xs leading-5 wrap-anywhere">
                    {/* What the server hands back leaves out the private parts. */}
                    <LinkText>{result?.input ?? link}</LinkText>
                  </p>
                ) : (
                  <label className="text-content-primary flex min-w-0 flex-1 basis-40 cursor-pointer items-center gap-3 py-2.5 font-mono text-sm leading-5">
                    <input
                      type="checkbox"
                      checked={isPicked}
                      disabled={isPending || (!isPicked && chosen.length >= limit)}
                      onChange={() => toggle(link)}
                      className="accent-accent size-5 shrink-0"
                    />
                    <span className="min-w-0 wrap-anywhere">
                      <LinkText>{link}</LinkText>
                    </span>
                  </label>
                )}
                {result !== null ? (
                  <p className="flex items-center gap-2 py-1">
                    <RiskBadge riskLevel={result.riskLevel} hasSigns={hasSigns} />
                    <span className="text-content-primary text-sm font-bold">
                      {result.score}
                      {t('scanner.scoreOutOf')}
                    </span>
                  </p>
                ) : outcome !== undefined || problem !== null ? (
                  <span className="body-muted text-xs font-bold">
                    {t(`scanner.batch.status.${outcome?.status ?? 'invalid'}`)}
                  </span>
                ) : null}
              </div>

              {result !== null ? <CheckedLink result={result} hasSigns={hasSigns} /> : null}
              {problem !== null ? (
                <p className="text-danger pb-2 text-sm">{localizeValidationMessage(t, problem)}</p>
              ) : null}
              {outcome?.status === 'failed' ? (
                <div className="space-y-2 pb-2">
                  <p className="text-danger text-sm">{batchErrorMessage(t, outcome.error)}</p>
                  {outcome.error.code === 'ANONYMOUS_TRIAL_EXHAUSTED' ? (
                    <Link
                      to="/license"
                      className="text-accent-strong inline-flex py-0.5 text-sm font-bold underline underline-offset-4"
                    >
                      {t('scanner.trialResultLink')}
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {valid.length > limit && open.length > 0 ? (
        <p id={hintId} className="body-secondary text-sm leading-6">
          {t('scanner.batch.limit', { limit })}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        {open.length > 0 ? (
          <BusyButton
            isBusy={isPending}
            disabled={chosen.length === 0}
            onClick={() => void check()}
            className="ui-button ui-button-primary"
          >
            {isPending
              ? t(isServerWaking ? 'server.waiting' : 'scanner.batch.starting')
              : t('scanner.batch.start', { count: chosen.length })}
          </BusyButton>
        ) : null}
        {results.length > 0 && !isPending ? (
          <button type="button" onClick={downloadCsv} className="ui-button ui-button-secondary">
            {t('scanner.batch.export')}
          </button>
        ) : null}
        {results.some(({ riskLevel }) => riskLevel !== 'LOW') ? (
          <Link
            to="/help"
            className="text-accent-strong inline-flex py-0.5 text-sm font-bold underline underline-offset-4"
          >
            {t('help.link')}
          </Link>
        ) : null}
      </div>
      {results.some(({ scanId }) => scanId === null) ? (
        <p className="body-muted text-xs">{t('scanner.batch.notSaved')}</p>
      ) : null}
    </div>
  );
}

/** One checked link: whose it is, what to do, and the reasons for its score on request. */
function CheckedLink({ result, hasSigns }: { readonly result: ScanData; readonly hasSigns: boolean }) {
  const { t } = useLocale();

  return (
    <div className="mt-2 min-w-0">
      <p className="text-content-primary font-mono text-base font-bold wrap-anywhere">
        <LinkText>{result.normalized.registrableDomain ?? result.normalized.asciiHost}</LinkText>
      </p>
      <p className="body-secondary mt-2 text-sm leading-6">
        {t(recommendedActionKey(result.riskLevel, hasSigns))}
      </p>
      {result.findings.length > 0 ? (
        <details className="mt-1">
          <summary className="chevron text-accent-strong w-fit cursor-pointer py-3 text-sm font-bold">
            {t('scanner.batch.reasons', { count: result.findings.length })}
          </summary>
          <FindingsList findings={result.findings} titleAs="h3" />
        </details>
      ) : null}
      {result.scanId ? (
        <Link
          to={'/scans/' + encodeURIComponent(result.scanId)}
          className="text-accent-strong mt-2 inline-flex py-0.5 text-sm font-bold underline underline-offset-4"
        >
          {t('scanner.savedResultLink')}
        </Link>
      ) : null}
    </div>
  );
}

function batchErrorMessage(t: ReturnType<typeof useLocale>['t'], error: NormalizedApiError): string {
  if (error.code === 'VALIDATION_ERROR' && error.fieldErrors?.url) {
    return localizeValidationMessage(t, error.fieldErrors.url);
  }
  return localizeApiError(t, error);
}
