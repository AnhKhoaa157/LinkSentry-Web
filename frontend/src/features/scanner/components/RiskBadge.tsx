import { Badge } from '@/components/ui/Badge';
import type { RiskLevel } from '@/features/scanner/schemas/scanResponse';
import type { TranslationKey } from '@/lib/i18n/translations';
import { useLocale } from '@/lib/i18n/useLocale';

const LABEL_KEYS: Record<RiskLevel, TranslationKey> = {
  LOW: 'riskBadge.low',
  MODERATE: 'riskBadge.moderate',
  HIGH: 'riskBadge.high',
  CRITICAL: 'riskBadge.critical',
};

const TONES: Record<RiskLevel, 'low' | 'moderate' | 'high' | 'critical'> = {
  LOW: 'low',
  MODERATE: 'moderate',
  HIGH: 'high',
  CRITICAL: 'critical',
};

interface Props {
  readonly riskLevel: RiskLevel;
  /** Whether something in the message around the link stood out, which the level knows nothing of. */
  readonly hasSigns?: boolean;
}

/** Text-and-colour risk indicator. Never colour alone. */
export function RiskBadge({ riskLevel, hasSigns = false }: Props) {
  const { t } = useLocale();
  return (
    <Badge tone={TONES[riskLevel]}>
      {t(riskLevel === 'LOW' && hasSigns ? 'riskBadge.lowButLook' : LABEL_KEYS[riskLevel])}
    </Badge>
  );
}
