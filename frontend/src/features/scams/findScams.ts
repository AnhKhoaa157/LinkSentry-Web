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

/** The scams that mention every word typed, or the start of it, in the title, story, signs or sample. */
export function findScams(query: string, locale: Locale): typeof SCAM_TYPES {
  const wanted = plainWords(query).split(' ');
  return SCAM_TYPES.filter(({ sample, copy }) => {
    const { title, story, signs, advice } = copy[locale];
    const text = ` ${plainWords([title, story, ...signs, advice, sample].join(' '))}`;
    return wanted.every((word) => text.includes(` ${word}`));
  });
}
