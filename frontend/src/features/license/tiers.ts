import * as z from 'zod/mini';

export const licenseTierSchema = z.enum(['PLUS', 'TEAM']);
export type LicenseTier = z.infer<typeof licenseTierSchema>;

/** `FREE` is an installation without an active license; the server has no such license tier. */
export type AccessTier = 'FREE' | LicenseTier;

export const ACCESS_TIERS = ['FREE', 'PLUS', 'TEAM'] as const satisfies readonly AccessTier[];

export interface TierLimits {
  /** Scans per rolling 24 hours; `null` is unlimited. */
  readonly scans: number | null;
  readonly batch: number;
  /** Days of saved history; `null` is none. */
  readonly historyDays: number | null;
  /** Chatbot questions per UTC day. */
  readonly chats: number;
  /** Default device cap; an administrator can set another. */
  readonly devices: number;
}

/** Display copy of the limits the backend enforces (`LicenseTier.java` and `application.yml`). */
export const TIER_LIMITS: Record<AccessTier, TierLimits> = {
  FREE: { scans: 5, batch: 3, historyDays: null, chats: 5, devices: 1 },
  PLUS: { scans: 100, batch: 10, historyDays: 30, chats: 50, devices: 3 },
  TEAM: { scans: null, batch: 50, historyDays: 90, chats: 200, devices: 20 },
};

/** Product names, the same in every language. */
export const TIER_NAMES: Record<AccessTier, string> = { FREE: 'Free', PLUS: 'Plus', TEAM: 'Team' };
