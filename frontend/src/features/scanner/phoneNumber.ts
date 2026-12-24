/**
 * Says what the digits of a phone number give away, such as the country it belongs to. Nothing is
 * looked up or sent, and it cannot tell who uses the number.
 */

import { findWrittenLinks } from '@/features/scanner/findLinks';

/** Digits people paste into the same box that nobody can call, and that should not be passed on. */
const PRIVATE_KINDS = ['card', 'account', 'code'] as const;

type PrivateKind = (typeof PRIVATE_KINDS)[number];
type PhoneKind =
  | 'mobile'
  | 'landline'
  | 'paidHotline'
  | 'freeHotline'
  | 'emergency'
  | 'report'
  | 'foreign'
  | 'unknown'
  | PrivateKind;

export interface PhoneNumber {
  readonly kind: PhoneKind;
  /** The number as people dial it, for showing and for a web search. */
  readonly number: string;
  /** Two-letter region of a foreign number, when its country code belongs to one country. */
  readonly region?: string | undefined;
}

/** Country codes with the region that uses them. Codes shared by several countries are left out. */
const REGIONS =
  '7:RU 20:EG 27:ZA 30:GR 31:NL 32:BE 33:FR 34:ES 36:HU 39:IT 40:RO 41:CH 43:AT 44:GB 45:DK 46:SE 47:NO ' +
  '48:PL 49:DE 51:PE 52:MX 53:CU 54:AR 55:BR 56:CL 57:CO 58:VE 60:MY 61:AU 62:ID 63:PH 64:NZ 65:SG 66:TH ' +
  '81:JP 82:KR 86:CN 90:TR 91:IN 92:PK 93:AF 94:LK 95:MM 98:IR 212:MA 213:DZ 216:TN 218:LY 220:GM 221:SN ' +
  '222:MR 223:ML 224:GN 225:CI 226:BF 227:NE 228:TG 229:BJ 230:MU 231:LR 232:SL 233:GH 234:NG 235:TD 236:CF ' +
  '237:CM 238:CV 239:ST 240:GQ 241:GA 242:CG 243:CD 244:AO 245:GW 248:SC 249:SD 250:RW 251:ET 252:SO 253:DJ ' +
  '254:KE 255:TZ 256:UG 257:BI 258:MZ 260:ZM 261:MG 263:ZW 264:NA 265:MW 266:LS 267:BW 268:SZ 269:KM 291:ER ' +
  '297:AW 298:FO 299:GL 350:GI 351:PT 352:LU 353:IE 354:IS 355:AL 356:MT 357:CY 358:FI 359:BG 370:LT 371:LV ' +
  '372:EE 373:MD 374:AM 375:BY 376:AD 377:MC 378:SM 380:UA 381:RS 382:ME 385:HR 386:SI 387:BA 389:MK 420:CZ ' +
  '421:SK 423:LI 501:BZ 502:GT 503:SV 504:HN 505:NI 506:CR 507:PA 509:HT 591:BO 592:GY 593:EC 595:PY 597:SR ' +
  '598:UY 670:TL 673:BN 674:NR 675:PG 676:TO 677:SB 678:VU 679:FJ 680:PW 682:CK 685:WS 686:KI 687:NC 688:TV ' +
  '689:PF 691:FM 692:MH 850:KP 852:HK 853:MO 855:KH 856:LA 880:BD 886:TW 960:MV 961:LB 962:JO 963:SY 964:IQ ' +
  '965:KW 966:SA 967:YE 968:OM 970:PS 971:AE 972:IL 973:BH 974:QA 975:BT 976:MN 977:NP 992:TJ 993:TM 994:AZ ' +
  '995:GE 996:KG 998:UZ';

const REGION_BY_CODE = new Map(REGIONS.split(' ').map((entry) => entry.split(':') as [string, string]));

/** Only a number, written the ways people write one: "+84 912 345 678", "(024) 3825-1234". */
const NUMBER_ONLY = /^\+?[\d\s.()-]{3,24}$/;
/** Digits written as an IP address, a date or an amount are something else. */
const OTHER_NUMBERS = /^(?:\d{1,3}(?:\.\d{1,3}){3}|\d{1,2}[.-]\d{1,2}[.-]\d{2,4}|[1-9]\d{0,2}(?:\.\d{3})+)$/;
/** Many Vietcombank accounts, which would pass for a call abroad that starts with 00. */
const ACCOUNT_LIKE_ABROAD = /^0\d{2}100\d{7}$/;

/** What a copied number may come with. "Gọi 0912345678" is a message rather than a number. */
const LABEL =
  /^(?:(?:tel|sms|sđt|sdt|đt|số điện thoại|điện thoại|di động|hotline|zalo|phone|mobile)\s*:|sđt|sdt|hotline)\s*/i;

/** The phone number that is all of {@link text}, or `null` when the text is anything else. */
export function readPhoneNumber(text: string): PhoneNumber | null {
  const trimmed = text
    .normalize('NFKC')
    .trim()
    .replace(LABEL, '')
    .replace(/\s*\((?:zalo|viber|telegram)\)$/i, '')
    .replace(/^\((\+\d{1,3})\)/, '$1')
    // The letter O next to digits stands for a zero.
    .replace(/(?<=\d)o|o(?=\d)/gi, '0');
  if (!NUMBER_ONLY.test(trimmed) || OTHER_NUMBERS.test(trimmed)) {
    return null;
  }
  const digits = trimmed.replace(/\D/g, '');
  const international = trimmed.startsWith('+')
    ? digits
    : /^00[1-9]/.test(digits) && !ACCOUNT_LIKE_ABROAD.test(digits)
      ? digits.slice(2)
      : null;
  if (international !== null && !international.startsWith('84')) {
    return international.length < 7 || international.length > 15
      ? null
      : { kind: 'foreign', number: `+${international}`, region: regionOf(international) };
  }
  // "+84 912..." and "84912..." are both ways to write 0912...
  const national =
    international !== null
      ? international.slice(2).replace(/^0*/, '0')
      : /^84[235789]\d{8,9}$/.test(digits)
        ? `0${digits.slice(2)}`
        : digits;
  // "+84 1900 1234" is dialled without the zero.
  const number = /^01[89]00/.test(national) ? national.slice(1) : national;
  return { kind: vietnameseKind(number), number };
}

/** "+855 12 345 678" or "1900 1234" inside a sentence. */
const IN_A_MESSAGE = /(?<![\w.+/-])(?:\+[1-9](?:[ .()-]{0,2}\d){7,14}|1900(?:[ .-]?\d){4,6})(?![\w%])/g;
/** An amount such as "+12.500.000" or "+1 200 000 VND", as in a note from a bank. */
const AMOUNT = /^\+\d{1,3}(?:([ .])\d{3})(?:\1\d{3})*$/;
const CURRENCY = /^\s?(?:vn[dđ]|[dđ]|usd|đồng|dong|k|tr)(?![\p{L}\d])/iu;

/**
 * The numbers in a message that are worth a warning by themselves: foreign ones, and hotlines that
 * charge the caller. Ordinary Vietnamese numbers say nothing about who sent the message.
 */
export function findCostlyNumbers(message: string): PhoneNumber[] {
  let text = message.normalize('NFKC');
  for (const link of findWrittenLinks(text)) {
    text = text.replaceAll(link, ' ');
  }
  const found = new Map<string, PhoneNumber>();
  for (const match of text.matchAll(IN_A_MESSAGE)) {
    const [written] = match;
    const phone = readPhoneNumber(written);
    const isAmount = AMOUNT.test(written) || CURRENCY.test(text.slice(match.index + written.length));
    if (phone !== null && !isAmount && (phone.kind === 'paidHotline' || isRealForeign(phone))) {
      found.set(phone.number, phone);
    }
  }
  return [...found.values()];
}

/** Among other digits, only a country code that exists makes a number foreign. */
function isRealForeign({ kind, number, region }: PhoneNumber): boolean {
  return kind === 'foreign' && (region !== undefined || /^\+1[2-9]\d{9}$/.test(number));
}

function vietnameseKind(number: string): PhoneKind {
  if (/^11[1-5]$/.test(number)) {
    return 'emergency';
  }
  if (/^(?:156|5656)$/.test(number)) {
    return 'report';
  }
  if (/^1900(?:\d{4}|\d{6})$/.test(number)) {
    return 'paidHotline';
  }
  if (/^1800(?:\d{4}|\d{6})$/.test(number)) {
    return 'freeHotline';
  }
  if (/^0(?:3[2-9]|5[25689]|7[06-9]|8[1-9]|9\d)\d{7}$/.test(number)) {
    return 'mobile';
  }
  if (/^02\d{9}$/.test(number)) {
    return 'landline';
  }
  if (/^\d{6}$/.test(number)) {
    return 'code';
  }
  if (/^[2-9]\d{15}(?:\d{3})?$/.test(number) && (number.startsWith('9704') || hasCardChecksum(number))) {
    return 'card';
  }
  // Nine digits, or ten or eleven from zero on, are a phone number with a mistake in it.
  return /^(?:[1-9]\d{9,18}|0\d{11,18})$/.test(number) ? 'account' : 'unknown';
}

/** The digits of a card add up to a multiple of ten when every second one is doubled (Luhn). */
function hasCardChecksum(number: string): boolean {
  const sum = [...number].reverse().reduce((total, digit, index) => {
    const value = Number(digit) * (index % 2 === 1 ? 2 : 1);
    return total + (value > 9 ? value - 9 : value);
  }, 0);
  return sum % 10 === 0;
}

/** Whether {@link phone} is no phone number but digits to keep to oneself, so no place to search for them. */
export function isPrivateNumber(phone: PhoneNumber): phone is PhoneNumber & { kind: PrivateKind } {
  return (PRIVATE_KINDS as readonly string[]).includes(phone.kind);
}

function regionOf(international: string): string | undefined {
  for (const length of [3, 2, 1]) {
    const region = REGION_BY_CODE.get(international.slice(0, length));
    if (region !== undefined) {
      return region;
    }
  }
  return undefined;
}
