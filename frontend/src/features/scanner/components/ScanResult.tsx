import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { useChat } from '@/features/chat/ChatContext';
import { CallFamily } from '@/features/family/CallFamily';
import { FindingsList } from '@/features/scanner/components/FindingsList';
import { LinkDetails } from '@/features/scanner/components/LinkDetails';
import { LinkOwner } from '@/features/scanner/components/LinkOwner';
import { NextSteps } from '@/features/scanner/components/NextSteps';
import { ReportMistake } from '@/features/scanner/components/ReportMistake';
import type { RiskLevel, ScanData } from '@/features/scanner/schemas/scanResponse';
import type { TranslationKey } from '@/lib/i18n/translations';
import { useLocale } from '@/lib/i18n/useLocale';

interface Props {
  readonly data: ScanData;
  /** What else stood out in the pasted text; the score knows nothing of it. */
  readonly signs?: ReactNode;
  /** Whether that is a sign of a scam, and not only a phone number or a name it mentions. */
  readonly hasSigns?: boolean;
}

const LEVEL_KEYS: Record<RiskLevel, TranslationKey> = {
  LOW: 'riskBadge.low',
  MODERATE: 'riskBadge.moderate',
  HIGH: 'riskBadge.high',
  CRITICAL: 'riskBadge.critical',
};

/** The signs that weigh most are shown; the rest are folded away. */
const SHOWN_FINDINGS = 3;

/**
 * The backend-owned risk state first, whose link it is, then what to do about it and
 * the reasons. The submitted value stays a plain text node.
 */
export function ScanResult({ data, signs, hasSigns = false }: Props) {
  const { locale, t } = useLocale();
  const chat = useChat();
  const analyzedDate = new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(data.analyzedAt));

  const findings = [...data.findings].sort((left, right) => right.points - left.points);
  const needsALook = data.riskLevel === 'LOW' && hasSigns;
  const moreFindings = findings.slice(SHOWN_FINDINGS);

  return (
    <section className="scan-result space-y-5" aria-live="polite" aria-labelledby="scan-result-heading">
      <div data-risk={data.riskLevel} className="scan-result__score rounded-[var(--radius-panel)] border">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 p-5 pb-3 sm:px-7 sm:pt-6">
          <p className="scan-result__level text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
            {t(needsALook ? 'riskBadge.lowButLook' : LEVEL_KEYS[data.riskLevel])}
          </p>
          <h2 id="scan-result-heading" className="text-content-primary text-3xl leading-none font-bold">
            {data.score}
            <span className="body-secondary text-base font-semibold">{t('scanner.scoreOutOf')}</span>
          </h2>
        </div>
        {/* The number above says the same. An attribute sets the width: the content policy allows no inline styles. */}
        <svg viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true" className="scan-result__bar">
          <rect width="100" height="1" className="scan-result__track" />
          <rect width={data.score} height="1" className="scan-result__fill" />
        </svg>

        <div className="space-y-4 p-5 pt-4 sm:px-7 sm:pb-6">
          <LinkOwner normalized={data.normalized} />
          <p className="body-secondary border-border-default border-t pt-3 text-xs leading-5">
            {t(needsALook ? 'scanner.resultNoteLook' : 'scanner.resultNote')}
          </p>
        </div>
      </div>

      {signs}

      <NextSteps
        riskLevel={data.riskLevel}
        score={data.score}
        registrableDomain={data.normalized.registrableDomain}
        findings={data.findings}
        analyzedAt={data.analyzedAt}
        hasSigns={hasSigns}
      />

      {data.riskLevel === 'LOW' && !hasSigns ? null : <CallFamily />}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {/* The signs hold the same link. */}
        {data.riskLevel === 'LOW' || signs ? null : (
          <Link
            to="/help"
            className="text-accent-strong inline-flex py-0.5 text-sm font-bold underline underline-offset-4"
          >
            {t('help.link')}
          </Link>
        )}
        {chat ? (
          <button
            type="button"
            className="ui-button ui-button-secondary"
            onClick={() =>
              chat.askAbout({
                score: data.score,
                riskLevel: data.riskLevel,
                ruleIds: data.findings.map((finding) => finding.ruleId),
              })
            }
          >
            {t('chat.askAboutResult')}
          </button>
        ) : null}
      </div>

      <section aria-labelledby="findings-heading" className="space-y-3">
        <h3 id="findings-heading" className="text-content-primary text-lg font-bold">
          {t('scanner.findingsHeading')}
        </h3>
        <FindingsList findings={findings.slice(0, SHOWN_FINDINGS)} />
        {moreFindings.length > 0 ? (
          <details>
            <summary className="chevron text-accent-strong w-fit cursor-pointer py-2 text-sm font-bold">
              {t('scanner.moreFindings', { count: moreFindings.length })}
            </summary>
            <div className="mt-2">
              <FindingsList findings={moreFindings} />
            </div>
          </details>
        ) : null}
      </section>

      <LinkDetails normalized={data.normalized} submitted={data.input} />

      <p className="body-muted text-xs leading-5">
        {t('scanner.limitBody')} {t('scanner.analyzedAt', { date: analyzedDate })}
      </p>
      <ReportMistake data={data} />
    </section>
  );
}
