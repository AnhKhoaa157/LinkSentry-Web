/**
 * Points out what scam messages often do besides holding a link, such as asking for an OTP.
 *
 * It runs in the browser on the pasted message, which never leaves the device. It gives no score
 * and no verdict: genuine messages do some of these things too, and a scam may do none of them.
 */

import { findLinks } from '@/features/scanner/findLinks';

/** In the order they are shown: what costs a reader the most comes first. */
export const MESSAGE_SIGNS = [
  'secret',
  'login',
  'app',
  'pay',
  'hide',
  'relative',
  'official',
  'threat',
  'easyMoney',
  'prize',
  'moveChat',
  'hurry',
] as const;

export type MessageSign = (typeof MESSAGE_SIGNS)[number];

const SECRET =
  '(?:otp|ma (?:xac (?:thuc|nhan|minh)|bao mat|pin|cvv)|mat khau|cvv|cvc|so the|password|passcode|pin|' +
  '(?:verification|security|login) code|card number)';

/**
 * Patterns for lower-case text without accents and punctuation, because scam messages are written
 * both with and without Vietnamese accents. Each clause is read on its own.
 */
const PATTERNS: Record<MessageSign, RegExp> = {
  secret: anyOf(
    `(?:cung cap|gui|doc|nhap|dien|khai bao|xac (?:nhan|minh)) (?:[a-z0-9]+ ){0,4}${SECRET}`,
    `cho (?:toi|em|minh|anh|chi|shop|ben) (?:[a-z0-9]+ ){0,4}${SECRET}`,
    `(?:send|enter|give|tell|provide|share|confirm) (?:[a-z0-9]+ ){0,4}${SECRET}`,
  ),
  login: anyOf(
    'dang nhap(?! thanh cong)',
    'cap nhat',
    'xac (?:minh|thuc|nhan)',
    'chuan hoa',
    'dong bo',
    'doi mat khau',
    'sign in',
    'log ?in',
    'verify',
    'update your',
  ),
  app: anyOf(
    '(?:cai(?: dat)?|tai(?: ve)?|install|download) (?:[a-z0-9]+ ){0,3}(?:ung dung|app|phan mem|file|tep|software)',
    'apk',
    'teamviewer|anydesk|ultraviewer',
  ),
  pay: anyOf(
    'dat coc|coc truoc|lay coc|tam ung|ung truoc|thu phi truoc|lay lai tien',
    '(?<!nguoi )(?:nop|dong) (?:phi|phat|tien|thue)',
    'phi (?:ship|van chuyen|luu kho|giai ngan|ho so|xu ly|bao hiem|hai quan)',
    'chuyen (?:khoan |tien )?(?:truoc|ngay|gap|vao|den|toi|qua|giup|ho)|vao so (?:tai khoan )?nay',
    '(?:chuyen|nap|gui)(?: khoan| tien)? nham',
    '(?:vui long|hay|yeu cau|can|phai|de nghi|giup|ho) (?:[a-z0-9]+ ){0,3}(?:chuyen (?:khoan|tien)|nap (?:tien|them))',
    '(?<!da |vua )(?:dong|nop|nap|chuyen) (?:them )?\\d[\\d ]*(?:k|d|dong|vnd|nghin|ngan|trieu|tr|usd)',
    'send (?:me )?(?:[a-z]+ )?money|transfer (?:the )?money|deposit',
    'pay (?:a|the) (?:[a-z]+ ){0,2}fee|customs fee',
  ),
  hide: anyOf(
    '(?:khong|dung)(?: duoc)? (?:noi|ke|tiet lo|bao|cho) (?:[a-z0-9]+ ){0,3}(?:ai|gia dinh|nguoi than|nguoi nha|nguoi khac|ngan hang)',
    'giu (?:bi mat|kin)|bi mat (?:chuyen an|dieu tra)',
    '(?:do not|dont|never) tell (?:anyone|your (?:family|bank))|keep (?:this|it) secret',
  ),
  relative: anyOf(
    'doi so (?:moi|dien thoai)|so (?:dien thoai )?moi cua (?:con|em|anh|chi|minh|chau)',
    '(?:mat|hong|hu) (?:dien thoai|dt)|dien thoai (?:[a-z]+ )?(?:hong|hu|mat)',
    'dang (?:o )?cap cuu|bi tai nan',
    'my new number|lost my phone|had an accident',
  ),
  official: anyOf(
    '(?:toi|em|anh|chi|minh|day) la (?:can bo|cong an|nhan vien|dieu tra vien|kiem sat vien|giao dich vien)',
    'can bo (?:phuong|xa|thue|cong an|dieu tra|phu trach|[a-z]+ [a-z]+ [a-z]+ qua)',
    '(?:lien he|gap|goi) (?:can bo|nhan vien)|co quan dieu tra|vien kiem sat',
    '(?:this is|i am|im) (?:[a-z]+ ){0,3}(?:officer|police|support team)',
  ),
  threat: anyOf(
    '(?:bi|tam)(?: tam)? khoa|khoa (?:tai khoan|tk|sim|thue bao|dich vu|the(?! (?:thao|duc|chat|hinh)))',
    'phong toa|dong bang|dinh chi|vo hieu hoa|thu hoi|thiet bi (?:khac|la(?= (?:dang|vua|da|vao)|$))',
    '(?:ngung|cat) (?:cung cap|dien|nuoc|lien lac|dich vu)',
    'bi khoi to|khoi to (?:vu an|bi can)|lenh (?:bat|kham xet|khoi to)|bat giam|tam giam|vu an|truy na',
    'trieu tap|rua tien|vi pham phap luat|xu phat|phat nguoi|no xau',
    '(?:account|card) (?:[a-z]+ ){0,3}(?:locked|suspended|blocked|closed)|arrest warrant|money laundering|legal action',
  ),
  easyMoney: anyOf(
    'viec nhe|luong cao|cong tac vien|ctv|hoa hong|lam(?: viec)? tai nha|lam nhiem vu|chot don',
    'kiem (?:them )?(?:thu nhap|tien)|thu nhap (?:[a-z]+ ){0,2}\\d+|viec (?:lam )?online|loi nhuan|hoan von',
    '(?:like|tha tim) (?:[a-z]+ )?(?:video|tiktok|youtube|bai)',
    'vay (?:nhanh|online|tin chap|duoc duyet)|khong (?:can )?the chap|giai ngan',
    'work from home|easy job|commission|guaranteed (?:profit|return)s?',
  ),
  prize: anyOf(
    'trung (?:thuong|giai)|nhan (?:qua|thuong)|phan (?:qua|thuong)|qua tang|tri an|hoan (?:tien|thue)',
    'diem thuong|tro cap|tang (?:ban|quy khach|ngay|mien phi)',
    'you(?: have|ve)? won|prize|free gift|refund|reward(?:s| points)?',
  ),
  moveChat: anyOf(
    '(?:ket ban|add|lien he|nhan tin|inbox|ib|lh|qua|vao(?: nhom)?|join|contact|message)(?: us| me)? (?:[a-z0-9]+ ){0,3}(?:zalo|telegram|tele|whatsapp|viber)',
    '(?:zalo|telegram|tele|whatsapp|viber) (?:0|84)\\d{8,9}',
  ),
  hurry: anyOf(
    'trong(?: vong)? \\d+ ?(?:h|gio|tieng|phut|ngay)|truoc \\d{1,2} ?(?:h|gio)|sau \\d+ ?(?:h|gio|phut)',
    '(?:trong|ngay|het) hom nay|khan cap|lap tuc|vao ngay|(?:chi )?con \\d+ (?:suat|phut|gio|tieng)',
    'sap het han|qua han|han chot|lan cuoi',
    'within \\d+ (?:hours|minutes|days)|immediately|urgent(?:ly)?|expires? (?:today|soon)|final notice',
  ),
};

/** Before a request, these turn it into the usual advice of a bank: "KHONG cung cap OTP cho bat ky ai". */
const ADVICE_NOT_TO =
  /(?:(?<!\bneu )\bkhong(?! phai)|\bchua bao gio|\bnever|\bdo not|\bdont|\bnot)(?: [a-z]+){0,8} ?$|\bdung ?$/;

/** A bank's message that carries the code itself, rather than asking for one. */
const CARRIES_CODE = anyOf('(?:otp|ma xac (?:thuc|nhan|minh)|code) (?:[a-z]+ ){0,8}\\d{4,8}');

/** A note of what already happened to an account, where "chuyen tien" is only the reference. */
const BALANCE_NOTE = /(?:^|\s|:)[+-] ?\d{1,3}(?:[.,]\d{3})+ ?(?:vnd|đ|d)/i;

/** Public advice about scams describes the very things looked for here. */
const PUBLIC_ADVICE = anyOf('canh giac|khuyen cao|beware');

const PLANNED_WORK = anyOf('bao tri|khu vuc');
const OFFICIAL_STORE = anyOf('(?<!khong co )(?:tren|tu|on|from) (?:the )?(?:app ?store|google play|ch play)');
const PROTECTED_THING = anyOf(SECRET, 'ma|the|thong tin');

/** Fewer words than this are a note next to a link, not a message to read closely. */
const MIN_WORDS = 5;

/** The signs in {@link text}, or none when it is only a link or a few words. */
export function messageSigns(text: string): MessageSign[] {
  const links = findLinks(text);
  let rest = text.normalize('NFC');
  for (const link of links) {
    // The words of a link are for the scan. Links typed without a scheme are found with one.
    rest = rest.replaceAll(link, ' ').replaceAll(link.replace(/^https:\/\//, ''), ' ');
  }
  const clauses = rest
    .split(/[\n!?;,…]+|\.(?!\w)|[.:](?=\s)/)
    .map(plainWords)
    .filter((clause) => clause !== '');
  const whole = clauses.join(' ');
  if (whole.split(' ').length < MIN_WORDS || PUBLIC_ADVICE.test(whole)) {
    return [];
  }

  const leadsSomewhere = links.length > 0 || /\bma qr\b|\bqr code\b/.test(whole);
  const isExplained: Partial<Record<MessageSign, boolean>> = {
    secret: CARRIES_CODE.test(whole),
    login: !leadsSomewhere,
    pay: BALANCE_NOTE.test(rest),
    app: OFFICIAL_STORE.test(whole),
    threat: PLANNED_WORK.test(whole),
  };
  const signs = MESSAGE_SIGNS.filter(
    (sign) =>
      isExplained[sign] !== true &&
      clauses.some((clause) => {
        const match = PATTERNS[sign].exec(clause);
        if (match === null) {
          return false;
        }
        if (sign === 'secret' || sign === 'app' || sign === 'login') {
          return !ADVICE_NOT_TO.test(clause.slice(0, match.index));
        }
        // "Khong cho ai biet ma OTP" protects the reader; "khong noi voi ai" isolates them.
        return sign !== 'hide' || !PROTECTED_THING.test(clause);
      }),
  );
  // Everyday messages have deadlines too.
  return signs.length === 1 && signs[0] === 'hurry' && !leadsSomewhere ? [] : signs;
}

/** Whole words only: a match never begins or ends inside another word. */
function anyOf(...patterns: string[]): RegExp {
  return new RegExp(`\\b(?:${patterns.join('|')})\\b`);
}

/** Lower case, no accents, single spaces: "Cung cấp mã OTP!" becomes "cung cap ma otp". */
function plainWords(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}|['’]/gu, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
