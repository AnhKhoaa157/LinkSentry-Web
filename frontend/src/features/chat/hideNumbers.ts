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

const PASSWORD_NAME = '(?<![\\p{L}\\d])(?:mật khẩu|mat khau|mk|pass|password|passcode)(?![\\p{L}\\d])';
/** A word right after "mật khẩu:" or "mk =", whatever it is made of. */
const PASSWORD_AFTER_COLON = new RegExp(`(${PASSWORD_NAME}[^\\n:=.?!]{0,30}[:=]\\s*)([^\\s]{4,64})`, 'giu');
/** Further on, only a word that mixes letters with digits or symbols, as no ordinary word does. */
const PASSWORD_NEARBY = new RegExp(
  `(${PASSWORD_NAME}(?:[ \\t]+[\\p{L}\\d]+){0,6}?[ \\t]+)((?=\\S*\\p{L})(?=\\S*[\\d@#$%^&*_+])\\S{5,64})`,
  'giu',
);
/** "mật khẩu của tôi là hoahong": the word after "là", when it is no word that a sentence goes on with. */
const PASSWORD_AS_WORD = new RegExp(
  `(${PASSWORD_NAME}(?:[ \\t]+[\\p{L}\\d]+){0,5}?[ \\t]+(là|la|is|was)[ \\t]+)(\\p{L}{4,64})(?!\\p{L})`,
  'giu',
);
/** One syllable without its accents. Vietnamese writes a space between them, so longer words stand out. */
const SYLLABLE =
  /^(?:ngh|ng|nh|ph|th|tr|ch|kh|gh|gi|qu|[bcdghklmnprstvx])?[aeiouy]{1,3}(?:ch|ng|nh|[cmnpt])?$/;
const AFTER_IS =
  /^(?:wrong|(?:in)?correct|required|needed|weak|strong|safe|leaked|stolen|compromised|exposed|expired|shared|saved|still|already|being|also|gone|used|reused|what|this|that|they|just|only|very|really|there|known|public|different)$/;
/** "500k", "20tr", "8h30" and "24h" mix them too. */
const AMOUNT_OR_TIME = /^\d[\d.,]*\p{L}{1,5}\d{0,2}[.,;!?)]*$/u;
/** An account number shorter than the ones that {@link LONG_NUMBER} takes. */
const SHORT_ACCOUNT =
  /(?<![\p{L}\d])(stk|số tài khoản|so tai khoan|số tk|so tk|account number)((?:\s*:|\s+(?:là|la|is))?\s*)\d{5,7}(?![\d.,]*\d)/giu;

const DATE = /^\d{1,2}[ -]\d{1,2}[ -]\d{4}$/;
/** Hotlines are public, and people ask whether one is real. */
const HOTLINE = /^1[89]00/;
const STARTS_WITH_UNIT = new RegExp(`^${UNIT}`, 'iu');

/**
 * The text as the assistant may see it. Someone in a hurry may paste a card number, a password or an
 * OTP, which no answer needs. Amounts of money stay.
 */
export function hideNumbers(text: string): string {
  return (
    text
      // Digits of another width, spaces that do not break, and accents typed as separate characters.
      .normalize('NFKC')
      .replace(PASSWORD_AFTER_COLON, hidePassword)
      .replace(PASSWORD_NEARBY, hidePassword)
      .replace(PASSWORD_AS_WORD, (whole, before: string, verb: string, word: string) =>
        isOrdinaryWord(word, verb) ? whole : `${before}***`,
      )
      .replace(SHORT_ACCOUNT, '$1$2***')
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

function isOrdinaryWord(word: string, verb: string): boolean {
  const plain = word.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
  return /^l/i.test(verb) ? SYLLABLE.test(plain) : AFTER_IS.test(plain);
}

function hidePassword(whole: string, before: string, password: string): string {
  if (AMOUNT_OR_TIME.test(password)) {
    return whole;
  }
  // A full stop or a comma may end the sentence, or be part of the password: hiding it is safer.
  return `${before}***`;
}
