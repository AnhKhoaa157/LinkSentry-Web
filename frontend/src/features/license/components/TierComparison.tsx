import { Badge } from '@/components/ui/Badge';
import { useLicense } from '@/features/license/context/useLicense';
import { ACCESS_TIERS, TIER_LIMITS, TIER_NAMES, type TierLimits } from '@/features/license/tiers';
import type { Translate } from '@/lib/i18n/LocaleContext';
import type { TranslationKey } from '@/lib/i18n/translations';
import { useLocale } from '@/lib/i18n/useLocale';
import { cn } from '@/lib/utils/cn';

const ROWS: readonly {
  readonly label: TranslationKey;
  readonly value: (limits: TierLimits, t: Translate) => string;
}[] = [
  {
    label: 'license.tiers.scans',
    value: ({ scans }, t) => (scans === null ? t('license.tiers.unlimited') : String(scans)),
  },
  { label: 'license.tiers.batch', value: ({ batch }) => String(batch) },
  {
    label: 'license.tiers.history',
    value: ({ historyDays }, t) =>
      historyDays === null ? t('license.tiers.none') : t('license.tiers.days', { days: historyDays }),
  },
  { label: 'license.tiers.chats', value: ({ chats }) => String(chats) },
  { label: 'license.tiers.devices', value: ({ devices }) => String(devices) },
];

/** What each license type allows, with this installation's own type marked. */
export function TierComparison() {
  const { accessTier } = useLicense();
  const { t } = useLocale();

  return (
    <section aria-labelledby="license-tiers-heading" className="space-y-4">
      <div>
        <h2 id="license-tiers-heading" className="text-content-primary text-xl font-bold">
          {t('license.tiers.heading')}
        </h2>
        <p className="body-secondary mt-1 text-sm leading-6">{t('license.tiers.intro')}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {ACCESS_TIERS.map((tier) => (
          <section
            key={tier}
            aria-label={TIER_NAMES[tier]}
            className={cn('surface-panel p-5', tier === accessTier && 'border-accent')}
          >
            <div className="flex min-h-7 items-center justify-between gap-2">
              <h3 className="text-content-primary text-lg font-bold">{TIER_NAMES[tier]}</h3>
              {tier === accessTier ? <Badge tone="accent">{t('license.tiers.current')}</Badge> : null}
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              {ROWS.map(({ label, value }) => (
                <div key={label} className="flex items-baseline justify-between gap-4">
                  <dt className="text-content-secondary">{t(label)}</dt>
                  <dd className="text-content-primary shrink-0 font-bold tabular-nums">
                    {value(TIER_LIMITS[tier], t)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </section>
  );
}
