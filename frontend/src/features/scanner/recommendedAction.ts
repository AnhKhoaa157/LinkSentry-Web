import type { RiskLevel } from '@/features/scanner/schemas/scanResponse';
import type { TranslationKey } from '@/lib/i18n/translations';

/**
 * What a non-expert should actually do, chosen only by the server's risk level.
 *
 * The frontend never re-derives risk (docs/ARCHITECTURE.md §1), so this is a
 * lookup and nothing more: no score thresholds, no finding inspection, no
 * second opinion about the link.
 */
export const RECOMMENDED_ACTION_KEY: Record<RiskLevel, TranslationKey> = {
  LOW: 'nextSteps.action.low',
  MODERATE: 'nextSteps.action.moderate',
  HIGH: 'nextSteps.action.high',
  CRITICAL: 'nextSteps.action.critical',
};

/** "No clear sign was found" would contradict the {@link hasSigns | signs} of the message around the link. */
export function recommendedActionKey(riskLevel: RiskLevel, hasSigns: boolean): TranslationKey {
  return riskLevel === 'LOW' && hasSigns ? 'nextSteps.action.lowButLook' : RECOMMENDED_ACTION_KEY[riskLevel];
}
