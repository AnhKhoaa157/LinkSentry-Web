/** What follows an amount of money or a time, which the assistant needs to answer. */
const UNIT =
  '\\s*(?:(?:đ|đồng|dong|vnd|vnđ|k|nghìn|nghin|ngàn|ngan|triệu|trieu|tr|tỷ|ty|usd|đô|phút|phut|giờ|gio|giây|giay)(?![\\p{L}\\d])|[$€%/])';

/** A card, an account, an identity or a phone number: eight digits or more, however they are spaced. */
const LONG_NUMBER = /(?<![\p{L}\d.,])\+?\d(?:[ -]?\d){7,}(?![\d.,]\d)/gu;
/** Groups that no amount of money has: a leading zero or country code, or four digits at a time. */
const NUMBER_WITH_DOTS =
  /(?<![\d.])(?:(?:\+?84\.?|0)\d{2,3}(?:\.\d{3,4}){2}|\d{4}(?:\.\d{4}){1,3}(?:\.\d{1,3})?)(?!\.?\d)/g;
const AREA_CODE = /\(\+?\d{2,4}\)(?:[ .-]?\d){6,10}(?!\d)/g;

const CODE_NAME =
  '(?:\\botp|mã xác (?:thực|nhận|minh)|ma xac (?:thuc|nhan|minh)|mã pin|ma pin|\\bpin|\\bcvv|\\bcvc|mật khẩu|mat khau|\\b(?:security|verification|login) code|\\bpassword)';
/** A code or a PIN is short, so it only counts next to its name. */
const CODE = new RegExp(
  `(${CODE_NAME}[^\\n]{0,40}?)(?<!\\d[ .,-]?)(?!1[89]00)\\d(?:[ -]?\\d){2,7}(?![ -]?\\d|[.,]\\d|${UNIT})`,
  'giu',
);
const CODE_BEFORE_NAME = new RegExp(
  `(?<![\\d.,])\\d(?:[ -]?\\d){3,7}(?=\\s+(?:là|la|is)\\s+(?:[\\p{L}]+\\s+){0,3}?${CODE_NAME})`,
  'giu',
);

const DATE = /^\d{1,2}[ -]\d{1,2}[ -]\d{4}$/;
/** Hotlines are public, and people ask whether one is real. */
const HOTLINE = /^1[89]00/;
const STARTS_WITH_UNIT = new RegExp(`^${UNIT}`, 'iu');

/**
 * The text as the assistant may see it. Someone in a hurry may paste a card number or an OTP, which
 * no answer needs. Amounts of money stay.
 */
export function hideNumbers(text: string): string {
  return (
    text
      // Digits of another width, spaces that do not break, and accents typed as separate characters.
      .normalize('NFKC')
      .replace(NUMBER_WITH_DOTS, '***')
      .replace(AREA_CODE, '***')
      .replace(LONG_NUMBER, (number, at: number, whole: string) =>
        DATE.test(number) ||
        HOTLINE.test(number) ||
        (/^[1-9]\d*$/.test(number) && STARTS_WITH_UNIT.test(whole.slice(at + number.length)))
          ? number
          : '***',
      )
      .replace(CODE_BEFORE_NAME, '***')
      .replace(CODE, '$1***')
  );
}
