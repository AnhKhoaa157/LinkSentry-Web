import { SCAM_TYPES } from '@/features/scams/scamTypes';
import type { Locale } from '@/lib/i18n/locale';

/** Lower case, no accents, one space between words: "Người giao HÀNG!" becomes "nguoi giao hang". */
function plainWords(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z\d]+/g, ' ')
    .trim();
}

/** Words that almost every search and every story has. */
const COMMON_WORDS = new Set(['lua', 'dao', 'kieu', 'bi', 'tin', 'nhan', 'the', 'a', 'scam', 'scams']);

/**
 * The scams that mention every word typed, or the start of it, in the title, story, signs or sample.
 * When none does, those that mention the most, if that is at least half of the words.
 */
export function findScams(query: string, locale: Locale): typeof SCAM_TYPES {
  const wanted = plainWords(query).split(' ');
  const scored = SCAM_TYPES.map((scam) => {
    const { sample, copy } = scam;
    const { title, story, signs, advice } = copy[locale];
    const text = ` ${plainWords([title, story, ...signs, advice, sample].join(' '))}`;
    const has = (word: string) => text.includes(` ${word}`);
    const telling = wanted.filter((word) => !COMMON_WORDS.has(word));
    return { scam, isFull: wanted.every(has), share: telling.filter(has).length / (telling.length || 1) };
  });
  const full = scored.filter(({ isFull }) => isFull);
  const best = Math.max(...scored.map(({ share }) => share));
  const found = full.length > 0 ? full : scored.filter(({ share }) => share === best && share >= 0.5);
  return found.map(({ scam }) => scam);
}
