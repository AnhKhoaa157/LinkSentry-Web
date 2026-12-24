import * as z from 'zod/mini';

import { riskLevelSchema } from '@/features/scanner/schemas/scanResponse';
import type { TranslationKey } from '@/lib/i18n/translations';

/**
 * Exact response of the licensed `GET /api/v1/scans` collection.
 *
 * Every object is strict so additive or breaking contract drift is surfaced at
 * the network boundary instead of being silently ignored by the history UI.
 */
const scanHistoryItemSchema = z.strictObject({
  scanId: z.uuid(),
  displayValue: z.string().check(z.minLength(1)),
  registrableDomain: z.nullable(z.string().check(z.minLength(1))),
  score: z.int().check(z.gte(0), z.lte(100)),
  riskLevel: riskLevelSchema,
  findingCount: z.int().check(z.nonnegative()),
  analyzedAt: z.iso.datetime({ offset: true }),
});

export const scanHistoryResponseSchema = z.strictObject({
  data: z.strictObject({
    items: z.array(scanHistoryItemSchema),
    nextCursor: z.nullable(z.string().check(z.minLength(1))),
  }),
  meta: z.strictObject({
    retentionDays: z.int().check(z.positive()),
  }),
});

/** Server-owned rule identifiers exposed as exact history filter values. */
export const historyRuleIds = [
  'BRAND_DOMAIN_MISMATCH',
  'BRAND_LOOKALIKE_HOSTNAME',
  'BRAND_IMPERSONATION_APK',
  'ENCODED_CHARACTERS',
  'EXCESSIVE_SUBDOMAINS',
  'EXCESSIVE_URL_LENGTH',
  'FAKE_GOVERNMENT_DOMAIN',
  'FAKE_VN_DOMAIN_ENDING',
  'IP_LITERAL_HOST',
  'KNOWN_URL_SHORTENER',
  'MISSING_HTTPS',
  'OFTEN_ABUSED_TLD',
  'PUNYCODE_HOST',
  'SPECIAL_USE_OR_PRIVATE_HOST',
  'FREE_HOSTING_PAGE',
  'BRAND_ON_FREE_HOSTING',
  'CHAT_OR_FORM_LINK',
  'RANDOM_LOOKING_DOMAIN',
  'REPORTED_HOST',
  'SUSPICIOUS_REDIRECT_TARGET',
  'IMPERSONATION_WITH_LURE',
  'SUSPICIOUS_KEYWORDS',
] as const;

export const historyRuleIdSchema = z.enum(historyRuleIds);

/** Typed UI labels for the exact server-owned values sent by history filters. */
export const historyRuleLabelKeys = {
  BRAND_DOMAIN_MISMATCH: 'history.rule.brandDomainMismatch',
  BRAND_LOOKALIKE_HOSTNAME: 'history.rule.brandLookalikeHostname',
  BRAND_IMPERSONATION_APK: 'history.rule.brandImpersonationApk',
  ENCODED_CHARACTERS: 'history.rule.encodedCharacters',
  EXCESSIVE_SUBDOMAINS: 'history.rule.excessiveSubdomains',
  EXCESSIVE_URL_LENGTH: 'history.rule.excessiveUrlLength',
  FAKE_GOVERNMENT_DOMAIN: 'history.rule.fakeGovernmentDomain',
  FAKE_VN_DOMAIN_ENDING: 'history.rule.fakeVnDomainEnding',
  IP_LITERAL_HOST: 'history.rule.ipLiteralHost',
  KNOWN_URL_SHORTENER: 'history.rule.knownUrlShortener',
  MISSING_HTTPS: 'history.rule.missingHttps',
  OFTEN_ABUSED_TLD: 'history.rule.oftenAbusedTld',
  PUNYCODE_HOST: 'history.rule.punycodeHost',
  SPECIAL_USE_OR_PRIVATE_HOST: 'history.rule.specialUseOrPrivateHost',
  SUSPICIOUS_KEYWORDS: 'history.rule.suspiciousKeywords',
  FREE_HOSTING_PAGE: 'history.rule.freeHostingPage',
  BRAND_ON_FREE_HOSTING: 'history.rule.brandOnFreeHosting',
  CHAT_OR_FORM_LINK: 'history.rule.chatOrFormLink',
  REPORTED_HOST: 'history.rule.reportedHost',
  RANDOM_LOOKING_DOMAIN: 'history.rule.randomLookingDomain',
  SUSPICIOUS_REDIRECT_TARGET: 'history.rule.suspiciousRedirectTarget',
  IMPERSONATION_WITH_LURE: 'history.rule.impersonationWithLure',
} as const satisfies Record<(typeof historyRuleIds)[number], TranslationKey>;

export const scanHistoryFiltersSchema = z.strictObject({
  riskLevel: z.nullable(riskLevelSchema),
  ruleId: z.nullable(historyRuleIdSchema),
});

export const DEFAULT_SCAN_HISTORY_FILTERS = {
  riskLevel: null,
  ruleId: null,
} as const;

export const scanInsightsWindowDaysSchema = z.union([z.literal(7), z.literal(30)]);

const scanInsightsTopFindingSchema = z.strictObject({
  ruleId: historyRuleIdSchema,
  title: z.string().check(z.trim(), z.minLength(1), z.maxLength(255)),
  count: z.int().check(z.positive()),
});

const scanInsightsDataSchema = z
  .strictObject({
    windowDays: scanInsightsWindowDaysSchema,
    totalScans: z.int().check(z.nonnegative()),
    scansLast7Days: z.int().check(z.nonnegative()),
    previous7Days: z.int().check(z.nonnegative()),
    riskDistribution: z.strictObject({
      LOW: z.int().check(z.nonnegative()),
      MODERATE: z.int().check(z.nonnegative()),
      HIGH: z.int().check(z.nonnegative()),
      CRITICAL: z.int().check(z.nonnegative()),
    }),
    topFindings: z.array(scanInsightsTopFindingSchema).check(z.maxLength(5)),
  })
  .check(
    z.refine(
      (data) =>
        Object.values(data.riskDistribution).reduce((sum, count) => sum + count, 0) === data.totalScans,
      { path: ['riskDistribution'], message: 'Risk distribution must equal total scans.' },
    ),
  );

export const scanInsightsResponseSchema = z.strictObject({
  data: scanInsightsDataSchema,
  meta: z.strictObject({
    retentionDays: z.int().check(z.positive()),
  }),
});

export type ScanHistoryItem = z.infer<typeof scanHistoryItemSchema>;
export type ScanHistoryResponse = z.infer<typeof scanHistoryResponseSchema>;
export type ScanHistoryFilters = z.infer<typeof scanHistoryFiltersSchema>;
export type HistoryRuleId = z.infer<typeof historyRuleIdSchema>;
export type ScanInsightsWindowDays = z.infer<typeof scanInsightsWindowDaysSchema>;
export type ScanInsightsResponse = z.infer<typeof scanInsightsResponseSchema>;
