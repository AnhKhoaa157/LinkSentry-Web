import { LinkText } from '@/components/ui/LinkText';
import { forgetChecks, useRecentChecks } from '@/features/recent/recentChecks';
import { RiskBadge } from '@/features/scanner/components/RiskBadge';
import { useLocale } from '@/lib/i18n/useLocale';

/** What was checked on this device, for people without the history of a license. */
export function RecentChecks() {
  const { locale, t } = useLocale();
  const checks = useRecentChecks();
  const date = new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', { dateStyle: 'short' });

  return checks.length > 0 ? (
    <details className="surface-panel">
      <summary className="chevron text-content-primary cursor-pointer p-4 text-base font-bold sm:px-6">
        {t('recent.heading', { count: checks.length })}
      </summary>
      <div className="px-4 pb-4 sm:px-6 sm:pb-5">
        <ul className="divide-border-default divide-y">
          {checks.map(({ domain, score, riskLevel, checkedAt }) => (
            <li key={domain} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
              <span className="text-content-primary min-w-0 flex-1 basis-40 font-mono text-sm wrap-anywhere">
                <LinkText>{domain}</LinkText>
              </span>
              <RiskBadge riskLevel={riskLevel} />
              <span className="text-content-primary text-sm font-bold">{score}/100</span>
              <span className="body-muted text-xs">{date.format(new Date(checkedAt))}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="body-muted text-xs leading-5">{t('recent.note')}</p>
          <button type="button" onClick={forgetChecks} className="ui-button ui-button-quiet">
            {t('recent.clear')}
          </button>
        </div>
      </div>
    </details>
  ) : null;
}
