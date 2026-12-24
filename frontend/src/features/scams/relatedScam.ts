import type { MessageSign } from '@/features/scanner/messageSigns';

/**
 * The story on the scams page that a sign belongs to, for the few signs that point to one story
 * only. Asking for money or hurrying the reader is part of almost all of them.
 */
export const RELATED_SCAM: Partial<Record<MessageSign, string>> = {
  blackmail: 'sextortion',
  relative: 'relative',
  official: 'police',
  prize: 'prize',
};
