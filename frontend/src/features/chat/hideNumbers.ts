/** A card, an account, an identity or a phone number: eight digits or more, however they are spaced. */
const LONG_NUMBER = /(?<![\p{L}\d.,])\+?\d(?:[ -]?\d){7,}(?![\d.,]\d)/gu;
const PHONE_WITH_DOTS = /(?<![\d.])0\d{2,3}(?:\.\d{3,4}){2}(?![\d.]\d)/g;

/** A code or a PIN is short, so it only counts next to its name. */
const CODE =
  /((?:\botp|mã xác (?:thực|nhận|minh)|ma xac (?:thuc|nhan|minh)|mã pin|ma pin|\bpin|\bcvv|\bcvc|mật khẩu|mat khau|\b(?:security|verification|login) code|\bpassword)[^\d\n]{0,20})\d{3,8}(?!\d)/giu;

const DATE = /^\d{1,2}[ -]\d{1,2}[ -]\d{4}$/;
/** Hotlines are public, and people ask whether one is real. */
const HOTLINE = /^1[89]00/;

/**
 * The text as the assistant may see it. Someone in a hurry may paste a card number or an OTP, which
 * no answer needs. Amounts of money, written with dots or commas, stay.
 */
export function hideNumbers(text: string): string {
  return text
    .replace(CODE, '$1***')
    .replace(PHONE_WITH_DOTS, '***')
    .replace(LONG_NUMBER, (number) => (DATE.test(number) || HOTLINE.test(number) ? number : '***'));
}
