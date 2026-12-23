import { TIER_NAMES, licenseTierSchema, type LicenseTier } from '@/features/license/tiers';
import { useLocale } from '@/lib/i18n/useLocale';
import { cn } from '@/lib/utils/cn';

export function TierSelect({
  id,
  value,
  onChange,
  disabled = false,
  className,
}: {
  readonly id: string;
  readonly value: LicenseTier;
  readonly onChange: (tier: LicenseTier) => void;
  readonly disabled?: boolean;
  readonly className?: string;
}) {
  const { t } = useLocale();

  return (
    <label className={cn('ui-label block', className)} htmlFor={id}>
      {t('admin.management.tier')}
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(licenseTierSchema.parse(event.target.value))}
        className="ui-input mt-2 px-3 py-2.5 font-normal"
      >
        {licenseTierSchema.options.map((tier) => (
          <option key={tier} value={tier}>
            {TIER_NAMES[tier]}
          </option>
        ))}
      </select>
    </label>
  );
}
