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
