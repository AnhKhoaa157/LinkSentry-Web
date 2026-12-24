import type { MessageSign } from '@/features/scanner/messageSigns';

/**
 * The story on the scams page that a sign belongs to, for the few signs that point to one story
 * only. Asking for money or hurrying the reader is part of almost all of them.
 */
export const RELATED_SCAM = {
  blackmail: 'sextortion',
  relative: 'relative',
  official: 'police',
  prize: 'prize',
  stranger: 'romance',
  receipt: 'receipt',
  forward: 'sim',
  scan: 'qrlogin',
  bait: 'vote',
  app: 'malware',
} as const satisfies Partial<Record<MessageSign, string>>;

export type RelatedScamId = (typeof RELATED_SCAM)[keyof typeof RELATED_SCAM];

export function relatedScam(sign: MessageSign): RelatedScamId | undefined {
  return (RELATED_SCAM as Partial<Record<MessageSign, RelatedScamId>>)[sign];
}
