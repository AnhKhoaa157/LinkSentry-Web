/**
 * The links of the quiz. Everything stays in the browser, and no link is ever made clickable.
 *
 * Genuine ones are the official addresses listed in the backend's brand registry evidence. The
 * registered domain of every fake one is made up: it must never be the domain of a real company.
 */
export interface Question {
  readonly id: string;
  /** Whom the message says the link belongs to, as Vietnamese readers know the name. */
  readonly claim: string;
  /** The link around its registered domain: what comes before, the domain itself, what follows. */
  readonly link: readonly [before: string, registeredDomain: string, after: string];
  readonly isReal: boolean;
}

export const QUESTIONS = [
  {
    id: 'subdomain',
    claim: 'Vietcombank',
    link: ['https://vietcombank.com.vn.', 'xac-minh-tai-khoan.top', '/dang-nhap'],
    isReal: false,
  },
  {
    id: 'www',
    claim: 'BIDV',
    link: ['https://www.', 'bidv.com.vn', '/'],
    isReal: true,
  },
  {
    id: 'fakeVn',
    claim: 'Techcombank',
    link: ['https://techcombank.', 'vn-bao-mat.vip', '/otp'],
    isReal: false,
  },
  {
    id: 'shortName',
    claim: 'Cục Cảnh sát giao thông',
    link: ['https://', 'csgt.vn', '/'],
    isReal: true,
  },
  {
    id: 'fakeGov',
    claim: 'Cổng Dịch vụ công quốc gia',
    link: ['https://dichvucong.', 'gov-vn.site', '/xac-thuc'],
    isReal: false,
  },
  {
    id: 'realGov',
    claim: 'Cổng Dịch vụ công quốc gia',
    link: ['https://', 'dichvucong.gov.vn', '/'],
    isReal: true,
  },
  {
    id: 'at',
    claim: 'Shopee',
    link: ['https://shopee.vn@', 'qua-tang-tri-an.xyz', '/nhan-qua'],
    isReal: false,
  },
  {
    id: 'oddEnding',
    claim: 'Zalo',
    link: ['https://', 'zalo.me', '/'],
    isReal: true,
  },
  {
    id: 'path',
    claim: 'MoMo',
    link: ['https://', 'ho-tro-khach-hang-247.site', '/momo.vn/hoan-tien'],
    isReal: false,
  },
  {
    id: 'brandInName',
    claim: 'VietinBank',
    link: ['https://', 'vietinbank-xac-thuc-tai-khoan.com', '/cap-nhat'],
    isReal: false,
  },
  {
    id: 'letters',
    claim: 'Vietcombank',
    link: ['https://', 'vietcornbank-dang-nhap.com', '/tai-khoan'],
    isReal: false,
  },
  { id: 'intBanking', claim: 'Sacombank', link: ['https://www.', 'isacombank.com.vn', '/'], isReal: true },
  { id: 'freePage', claim: 'VNeID', link: ['https://vneid-cap-nhat.', 'pages.dev', '/'], isReal: false },
  { id: 'shortLink', claim: 'Shopee', link: ['https://', 'shope.ee', '/9KxTq2'], isReal: true },
  {
    id: 'googlePage',
    claim: 'BIDV',
    link: ['https://sites.', 'google.com', '/view/ngan-hang-bidv-ho-tro'],
    isReal: false,
  },
  { id: 'topUp', claim: 'Garena', link: ['https://', 'napthe.vn', '/'], isReal: true },
  {
    id: 'hyphenVn',
    claim: 'Agribank',
    link: ['https://agribank.', 'com-vn.online', '/xac-minh'],
    isReal: false,
  },
  { id: 'abbreviation', claim: 'TPBank', link: ['https://', 'tpb.vn', '/'], isReal: true },
  {
    id: 'longFront',
    claim: 'Bưu điện Việt Nam',
    link: ['https://vnpost.vn.tra-cuu-buu-kien.', 'giao-hang-lai-24h.icu', '/phi-ship'],
    isReal: false,
  },
  { id: 'hyphenReal', claim: 'NCB', link: ['https://www.', 'ncb-bank.vn', '/'], isReal: true },
  {
    id: 'foreignLetters',
    claim: 'Shopee',
    link: ['https://', 'xn--shoee-tri-an-khach-hang-n2s.com', '/voucher'],
    isReal: false,
  },
  { id: 'post', claim: 'Bưu điện Việt Nam', link: ['https://', 'vnpost.vn', '/'], isReal: true },
  {
    id: 'redirect',
    claim: 'Tiki',
    link: ['https://', 'uu-dai-cuoi-nam-cua-ban.shop', '/go?url=https://tiki.vn/qua-tang'],
    isReal: false,
  },
  { id: 'power', claim: 'EVN', link: ['https://www.', 'evn.com.vn', '/'], isReal: true },
  {
    id: 'oneLetter',
    claim: 'Điện Máy Xanh',
    link: ['https://www.', 'dienmayxamh.shop', '/tri-an'],
    isReal: false,
  },
  {
    id: 'airline',
    claim: 'Vietnam Airlines',
    link: ['https://www.', 'vietnamairlines.com', '/'],
    isReal: true,
  },
  {
    id: 'realVnEnding',
    claim: 'Garena',
    link: ['https://', 'garena-nap-the-uy-tin.vn', '/nhan-qua'],
    isReal: false,
  },
  { id: 'bankCard', claim: 'SeABank', link: ['https://', 'seanet.vn', '/'], isReal: true },
  {
    id: 'appFile',
    claim: 'Bảo hiểm xã hội Việt Nam',
    link: ['https://', 'bhxh-vssid-tai-ve.com', '/vssid.apk'],
    isReal: false,
  },
  { id: 'wallet', claim: 'Viettel Money', link: ['https://', 'viettelmoney.vn', '/'], isReal: true },
  {
    id: 'powerBill',
    claim: 'EVN',
    link: ['https://evn.com.vn.', 'tra-cuu-tien-dien-no.top', '/thanh-toan'],
    isReal: false,
  },
  { id: 'police', claim: 'VNeID', link: ['https://', 'vneid.gov.vn', '/'], isReal: true },
  {
    id: 'cheapFlight',
    claim: 'Vietjet',
    link: ['https://', 'vietjetair-ve-re-dip-tet.shop', '/dat-cho'],
    isReal: false,
  },
  {
    id: 'flight',
    claim: 'Bamboo Airways',
    link: ['https://www.', 'bambooairways.com', '/'],
    isReal: true,
  },
] as const satisfies readonly Question[];

export type QuizQuestion = (typeof QUESTIONS)[number];

/** A new order for each game (Fisher–Yates). */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let last = result.length - 1; last > 0; last--) {
    const other = Math.floor(random() * (last + 1));
    [result[last], result[other]] = [result[other] as T, result[last] as T];
  }
  return result;
}

/** Questions in one game. */
export const GAME_LENGTH = 10;

/**
 * The questions of one game: four to six genuine ones, so that counting them does not help, and
 * those of the last game only when there are no others left.
 */
export function drawFrom<T>(
  questions: readonly T[],
  isReal: (question: T) => boolean,
  lastGame: readonly T[] = [],
  random: () => number = Math.random,
): T[] {
  const pool = shuffled(questions, random).sort(
    (a, b) => Number(lastGame.includes(a)) - Number(lastGame.includes(b)),
  );
  const realCount = 4 + Math.floor(random() * 3);
  return shuffled(
    [
      ...pool.filter(isReal).slice(0, realCount),
      ...pool.filter((question) => !isReal(question)).slice(0, GAME_LENGTH - realCount),
    ],
    random,
  );
}

export function drawGame(lastGame?: readonly QuizQuestion[], random?: () => number): QuizQuestion[] {
  return drawFrom<QuizQuestion>(QUESTIONS, (question) => question.isReal, lastGame, random);
}
