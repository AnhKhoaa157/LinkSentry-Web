import type { MessageSign, SignQuote, SignQuotes } from '@/features/scanner/messageSigns';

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
  ['official', /truy vết|truy vet|an ninh mạng hỗ trợ/i, 'recovery'],
  ['official', /điện lực|dien luc|cấp nước|cap nuoc/i, 'utility'],
  ['official', /ngân hàng|ngan hang|giao dịch viên|giao dich vien/i, 'bank'],
  ['official', /nhà mạng|nha mang|viettel|vinaphone|mobifone/i, 'sim'],
  ['relative', /bệnh viện|benh vien|cấp cứu|cap cuu|viện phí|vien phi|phẫu thuật|phau thuat/i, 'hospital'],
  ['relative', /thẻ (?:cào|viettel|garena)|the (?:cao|viettel|garena)|gift cards?/i, 'boss'],
  ['blackmail', /(?:không|khong) (?:trả|tra)(?!\p{L})/iu, 'debt'],
] as const satisfies ReadonlyArray<readonly [MessageSign, RegExp, string]>;

/**
 * For a message whose signs point to no story, as when it only asks for money: what it is about.
 * Read without accents and in this order, the most telling words first.
 */
export const RELATED_BY_TOPIC = [
  [
    'medicine',
    /tri (?:khoi|dut diem|tan goc)|(?:cam ket|bao|dam bao) (?:chua )?khoi|khoi (?:[a-z]+ ){0,3}tan goc|thuc pham chuc nang|lieu trinh|thuoc (?:nam|bac|gia truyen|dong y)\b|miracle cure/,
  ],
  ['fireworks', /\bphao (?:hoa|no|dan|tet)\b|fire(?:works|crackers)/],
  [
    'recovery',
    /(?:lay lai|thu hoi) (?:[a-z]+ ){0,4}(?:tien|von)|tien (?:bi lua|treo)|truy vet|recover (?:[a-z]+ ){0,3}(?:money|funds)/,
  ],
  [
    'account',
    /(?:thue|mua|muon|ban|dung ten) (?:[a-z]+ ){0,3}(?:tai khoan|tk) (?:ngan hang|atm)|nhan (?:ho|giup) (?:[a-z]+ )?\d|giao dich (?:ho|giup)|(?:thue|muon) (?:[a-z]+ )?(?:tai khoan|tk) nhan tien|dua the atm|gui nho (?:[a-z0-9]+ ){0,4}tai khoan/,
  ],
  ['cash', /doi tien (?:moi|le|li xi|tet)|tien moi li xi|tien gia\b|(?:new|crisp) (?:bank ?)?notes/],
  [
    'charity',
    /tu thien|quyen gop|keu goi giup|tam long|ung ho (?:be|chau|dong bao|ba con|gia dinh|hoan canh|nguoi dan)|\bcharity\b|\bdonat(?:e|ion)s?\b/,
  ],
  [
    'benefit',
    /thuong (?:tet|cuoi nam)|(?:qua|ho tro|goi) tet|tro cap|luong huu|bao hiem (?:xa hoi|y te)|\bbhyt\b|\bbhxh\b|nha nuoc (?:tang|cho|ho tro)|ho ngheo|nguoi (?:cao tuoi|gia|tren \d+ tuoi)|quy phuc loi|cong doan/,
  ],
  [
    'loan',
    /khoan vay|\bvay \d|the chap|(?:cho|ho so|duyet|goi) vay|(?:cho|duoc) (?:[a-z]+ )?vay (?:lien|ngay)|vay (?:nhanh|online|tin chap|tien mat)|chung minh thu nhap|giai ngan|no xau|\bloan\b/,
  ],
  [
    'order',
    /(?:bo doi|don vi|doanh trai|nha truong|\btruong) .*\bdat \d+|\bdat \d+ (?:suat|phan|ban|hop|coc|thung) .*(?:mua (?:ho|giup)|ung|bo doi|don vi)|luong kho/,
  ],
  ['malware', /\bvirus\b|ma doc|dieu khien tu xa|microsoft support/],
  ['buyer', /\bcourier\b/],
  [
    'romance',
    /(?:quan doi|bac si|ky su|linh my) (?:[a-z]+ ){0,2}o (?:my|syria|nuoc ngoai|gian khoan)|(?:quan doi|linh) my\b|oil rig|\blove you\b|\btinder\b|hen ho|\bly hon\b|\bco don\b/,
  ],
  [
    'debt',
    /(?:chuyen|gui|ck) nham (?:[a-z]+ )?\d|(?:accidentally|mistakenly) (?:sent|paid)|(?:thu hoi|doi) no\b|khong tra (?:thi )?(?:toi|tao|ben)|\bvay ben (?:toi|chau|em)/,
  ],
  [
    'hospital',
    /cap cuu|(?<!(?:nhan|sinh|van|hoc) )vien phi|nhap vien|chuyen vien|(?:bi|gap) tai nan|(?:dang|phai|can) mo (?:gap|ruot|ngay)|surgery|car (?:crash|accident)/,
  ],
  [
    'job',
    /cong tac vien|\bctv\b|nhiem vu|viec (?:nhe|lam|online)|(?:nhan|tim|xin|gui) viec|chot don|don ao|mau nhi|\btuyen (?:nhan|nguoi|dung|gap|\d)|trung tuyen|danh gia|dong phuc|test game|giam khao|kiem tien online|\bjob\b|\brecruiting\b|product review|work from home|part time/,
  ],
  [
    'ticket',
    /\bve (?:may bay|tau|xe|concert|xem|gia|tet)|giuong nam|khach san|homestay|nha nghi|resort|dat phong|\btour\b|ma (?:dat cho|ve (?:may bay|tau|xe))|(?:hoan|huy|doi) ve\b|(?:huy|doi) chuyen|nha xe|flight|hotel/,
  ],
  [
    'abroad',
    /(?:suat|hoc bong) du hoc|(?:lao dong|lam viec|di lam|du hoc|hai nho|visa) (?:[a-z]+ ){0,4}(?:nuoc ngoai|uc|han|nhat|duc|canada|my)\b|xuat khau lao dong|\bxkld\b|(?:bao|chac|lo) (?:dau )?visa|\bvisa\b.*(?:guaranteed|job)/,
  ],
  [
    'fortune',
    /giai han|(?:xem|thay) boi|yem bua|duyen am|dai han|(?:tien|lam|cung) le\b|\bcurse\b|\britual\b|fortune tell/,
  ],
  [
    'lost',
    /tien chuoc|(?:giu|nhat duoc|tim thay) (?:[a-z]+ ){0,2}(?:cho|meo|cun|vi|giay to)\b(?! phep)|(?:found|have) your (?:dog|cat|pet|wallet)/,
  ],
  ['land', /dat ngop|(?:lo|mieng|manh|thua|ban) dat\b(?! (?:hang|coc))|so (?:do|hong)\b|moi gioi/],
  [
    'rent',
    /phong tro|nha tro|(?:thue|xem|giu) (?:phong|nha|can ho)\b|chu nha\b|\blandlord\b|\brent(?:al)?\b|apartment/,
  ],
  [
    'invest',
    /dau tu|gop von|co phieu|chung khoan|doc lenh|lenh vang|\bvang (?:sjc|nhan|mieng|noi bo)|san (?:quoc te|giao dich)|tien ao|sinh loi|loi nhuan|tien lai|(?<!(?:hoan|tra|gui|chuyen|ck|nap) )lai (?:suat )?\d+|(?:muon|duoc|moi) rut|dat nen|nha cai|nguoi choi moi|von \d+|crypto|coin\b|forex|trading|invest/,
  ],
  [
    'delivery',
    /shipper|phi ship|buu (?:kien|pham)|(?:kien|don) hang|hoi vien|thong quan|hai quan giu|parcel|package|redelivery/,
  ],
  ['sim', /\bsim\b|thue bao|nha mang|cat lien lac|goi cuoc/],
  [
    'utility',
    /(?:tien|cat|hoa don) (?:dien|nuoc)(?! (?:thoai|ngoai))|dien luc|cap nuoc|electricity|power bill/,
  ],
  [
    'police',
    /cong an|canh sat|dieu tra|vu an|toa an|thi hanh an|trieu tap|phat nguoi|\bcsgt\b|vneid|\bcan bo\b|rua tien|ma tuy|police|arrest|tax office/,
  ],
  ['vote', /binh chon|\bvote\b/],
  [
    'page',
    /ban quyen|khang nghi|vo hieu hoa|fanpage|(?:trang|tai khoan) (?:facebook|instagram|tiktok|youtube)|(?:tai khoan|tk) zalo|zalo sap het han|tu google|tai khoan (?:cua ban )?(?:google|telegram)|(?:zalo|facebook|tiktok|telegram) (?:cua (?:[a-z]+ ){1,2})?(?:se |da |vua |dang )?bi khoa|(?:amazon|apple) (?:account|support|security)|whatsapp will|verification code to|apple id|icloud|netflix|paypal|(?:steam|facebook|instagram|google|whatsapp) (?:account|code)|copyright|mailbox|(?:membership|subscription) (?:[a-z]+ )?expired|sign in (?:to|from)|verify your password/,
  ],
  [
    'boss',
    /\bsep\b|giam doc|lanh dao|ke toan|the cao|the (?:viettel|vinaphone|mobifone|garena)|(?:sang|doi|so) (?:so )?tai khoan moi|doi (?:so tai khoan|ngan hang)|(?:boss|meeting) .*gift cards?|gift cards? .*(?:boss|meeting)|truong phong|\bceo\b|\binvoices?\b|account (?:has )?changed|new account number/,
  ],
  [
    'relative',
    /\b(?:me|ba|bo|di|cau|chu|co|bac) (?:oi|ha) con|con oi (?:me|ba|bo)|cho (?:em|con|chau|minh|anh|chi) (?:muon|vay do)|\bket (?:tien|chut)|\b(?:mom|mum|dad)\b|goi video|video call|ket o san bay/,
  ],
  [
    'bank',
    /ngan hang (?!(?:de|cho) )|(?:vietcom|techcom|viettin|vietin|agri|sacom|vp|mb|tp)bank|the tin dung|sinh trac|lenh chuyen tien|(?:tai khoan|\bthe) (?:cua (?:[a-z]+ ){1,2})?(?:vua |da )?bi (?:khoa|tru|han che)|bank account|credit card/,
  ],
  [
    'shop',
    /thanh ly|giam gia|\bsale\b|gia (?:re|si|xuong|soc)|xa (?:kho|hang)|can ban|mua \d+ tang|hang xach tay/,
  ],
] as const satisfies ReadonlyArray<readonly [string, RegExp]>;

export type RelatedScamId =
  | (typeof RELATED_SCAM)[keyof typeof RELATED_SCAM]
  | (typeof RELATED_BY_WORDS)[number][2]
  | (typeof RELATED_BY_TOPIC)[number][0];

export type RelatedScams = Partial<Record<MessageSign, RelatedScamId>>;

const POLICE = /cong an|canh sat|dieu tra|vu an|toa an|rua tien|ma tuy|police|criminal/;

/** The stories, besides the police, in which someone speaks for an office. */
const OFFICES: ReadonlySet<RelatedScamId> = new Set(['sim', 'utility', 'bank', 'benefit', 'delivery']);

/** Lower case, no accents, one space between words. */
function plainWords(message: string): string {
  return message
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll('đ', 'd')
    .replace(/[^a-z\d]+/g, ' ');
}

function topicOf(words: string): RelatedScamId | undefined {
  return RELATED_BY_TOPIC.find(([, about]) => about.test(words))?.[0];
}

function relatedScam(sign: MessageSign, words: string, quote?: SignQuote): RelatedScamId | undefined {
  if (quote !== undefined) {
    // "cháu là cán bộ | điện lực": the office often stands right after what gave it away.
    const said = `${quote.words} ${quote.after.split(' ').slice(0, 3).join(' ')}`.normalize('NFC');
    const byWords = RELATED_BY_WORDS.find(([of, office]) => of === sign && office.test(said));
    if (byWords !== undefined) {
      return byWords[2];
    }
  }
  if (sign === 'official' && !POLICE.test(words)) {
    // "SIM của anh sẽ bị khóa, gặp nhân viên": what it is about tells the office.
    const topic = topicOf(words);
    if (topic !== undefined && OFFICES.has(topic)) {
      return topic;
    }
    // "Em là nhân viên Samsung" is a company, not the police.
    if (/nhan vien|microsoft|apple|windows/.test(words)) {
      return undefined;
    }
  }
  return (RELATED_SCAM as Partial<Record<MessageSign, RelatedScamId>>)[sign];
}

const STORIES: ReadonlySet<unknown> = new Set([
  ...Object.values(RELATED_SCAM),
  ...RELATED_BY_WORDS.map(([, , story]) => story),
  ...RELATED_BY_TOPIC.map(([story]) => story),
]);

/** Keeps the entries that name a story, of a value read back from storage. */
export function readStories(stored: unknown, signs: readonly MessageSign[]): RelatedScams {
  const entries = typeof stored === 'object' && stored !== null ? Object.entries(stored) : [];
  return Object.fromEntries(
    entries.filter(([sign, story]) => signs.some((name) => name === sign) && STORIES.has(story)),
  );
}

/** The story behind each sign of a message. When no sign has one, the first gets the story its words tell. */
export function relatedScams(
  signs: readonly MessageSign[],
  quotes: SignQuotes,
  message: string,
): RelatedScams {
  const words = plainWords(message);
  const stories: RelatedScams = {};
  for (const sign of signs) {
    const story = relatedScam(sign, words, quotes[sign]);
    if (story !== undefined) {
      stories[sign] = story;
    }
  }
  const [first] = signs;
  if (first !== undefined && Object.keys(stories).length === 0) {
    const topic = topicOf(words);
    if (topic !== undefined) {
      stories[first] = topic;
    }
  }
  return stories;
}
