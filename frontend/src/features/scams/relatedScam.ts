import type { MessageSign, SignQuote } from '@/features/scanner/messageSigns';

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

/** Words that make it another story: not every office is the police, and not every threat is about a video. */
export const RELATED_BY_WORDS = [
  ['official', /điện lực|dien luc|cấp nước|cap nuoc/i, 'utility'],
  ['official', /ngân hàng|ngan hang|giao dịch viên|giao dich vien/i, 'bank'],
  ['official', /nhà mạng|nha mang|viettel|vinaphone|mobifone/i, 'sim'],
  ['blackmail', /(?:không|khong) (?:trả|tra)(?!\p{L})/iu, 'debt'],
] as const satisfies ReadonlyArray<readonly [MessageSign, RegExp, string]>;

export type RelatedScamId =
  (typeof RELATED_SCAM)[keyof typeof RELATED_SCAM] | (typeof RELATED_BY_WORDS)[number][2];

/** The extension knows the sign but not the words, which stay on the page they were selected in. */
export function relatedScam(sign: MessageSign, quote?: SignQuote): RelatedScamId | undefined {
  if (quote !== undefined) {
    // "cháu là cán bộ | điện lực": the office often stands right after what gave it away.
    const said = `${quote.words} ${quote.after.split(' ').slice(0, 3).join(' ')}`.normalize('NFC');
    const byWords = RELATED_BY_WORDS.find(([of, words]) => of === sign && words.test(said));
    if (byWords !== undefined) {
      return byWords[2];
    }
  }
  return (RELATED_SCAM as Partial<Record<MessageSign, RelatedScamId>>)[sign];
}
