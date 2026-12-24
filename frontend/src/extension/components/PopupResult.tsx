import { ExplainResult } from '@/features/explanation/components/ExplainResult';
import { FindingsList } from '@/features/scanner/components/FindingsList';
import { NextSteps } from '@/features/scanner/components/NextSteps';
import { RiskBadge } from '@/features/scanner/components/RiskBadge';
import type { ScanData } from '@/features/scanner/schemas/scanResponse';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  readonly data: ScanData;
  /** Whether something in the selected message around the link stood out. */
  readonly hasSigns: boolean;
}

/** One result in the popup. `data.input` is never rendered or handed on. */
export function PopupResult({ data, hasSigns }: Props) {
  const { t } = useLocale();

  return (
    <section className="popup-result" aria-live="polite">
      <div className="popup-score-card" data-risk={data.riskLevel}>
        <div className="popup-score-card__topline">
          <h2 className="popup-section-label">{t('popup.result.label')}</h2>
          <RiskBadge riskLevel={data.riskLevel} hasSigns={hasSigns} />
        </div>
        <div className="popup-score-card__body">
          <p className="popup-score">
            <span>{data.score}</span>
            <small>/100</small>
          </p>
          <div className="popup-score-track" aria-hidden="true">
            <span style={{ width: `${data.score}%` }} />
          </div>
        </div>
        {data.normalized.registrableDomain !== null ? (
          <p className="popup-score-domain">
            {t('popup.result.domain')} <b>{data.normalized.registrableDomain}</b>
          </p>
        ) : null}
      </div>

      {/* Only risk level, score, registrable domain, finding titles and the date are
          handed on — never data.input. */}
      <NextSteps
        riskLevel={data.riskLevel}
        score={data.score}
        registrableDomain={data.normalized.registrableDomain}
        findings={data.findings}
        analyzedAt={data.analyzedAt}
        hasSigns={hasSigns}
      />

      <div className="popup-findings">
        <div className="popup-section-heading">
          <h2>{t('popup.result.findingsHeading')}</h2>
          <span>{data.findings.length}</span>
        </div>
        <FindingsList findings={data.findings} titleAs="h3" />
      </div>

      {/* AI advisory is only ever reachable for a licensed device: `scanId` is
          `null` for every trial (unlicensed) scan, since the backend only
          persists scan history for a licensed device's request
          (docs/ARCHITECTURE.md §5). `ExplainResult` itself also self-gates on
          a `null` id, so this mirrors the same server-truth check
          `Scanner.tsx` already uses on the web — a trial device sees only the
          core scan flow above, with no AI section at all. */}
      <ExplainResult scanId={data.scanId} />
    </section>
  );
}
