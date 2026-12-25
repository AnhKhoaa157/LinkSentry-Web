export interface Hotline {
  /** The id of the organisation in `officialSites.ts`. */
  readonly id: string;
  readonly name: string;
  /** For personal customers, spaced the way it is read out. */
  readonly number: string;
}

/**
 * Hotlines that at least two pages of the organisation's own site gave, one of them recent, when
 * they were last looked up in December 2026. Nothing from another site, a directory or an advert may be added:
 * a wrong number here would send someone who was just robbed to a stranger. When one is changed, look the
 * others up again too, and move the month in `hotline.note`.
 */
export const HOTLINES: readonly Hotline[] = [
  { id: 'acb', name: 'ACB', number: '1900 54 54 86' },
  { id: 'agribank', name: 'Agribank', number: '1900 55 88 18' },
  { id: 'bachhoaxanh', name: 'Bách Hóa Xanh', number: '1900 1908' },
  { id: 'bhxh', name: 'Bảo hiểm xã hội Việt Nam', number: '1900 9068' },
  { id: 'bidv', name: 'BIDV', number: '1900 9247' },
  { id: 'vnpost', name: 'Bưu điện Việt Nam', number: '1900 54 54 81' },
  { id: 'cellphones', name: 'CellphoneS', number: '1800 2097' },
  { id: 'dichvucong', name: 'Cổng Dịch vụ công', number: '1800 1096' },
  { id: 'dsvn', name: 'Đường sắt Việt Nam', number: '1900 6469' },
  { id: 'evn', name: 'EVN', number: '1558' },
  { id: 'eximbank', name: 'Eximbank', number: '1900 6655' },
  { id: 'f88', name: 'F88', number: '1800 6388' },
  { id: 'longchau', name: 'FPT Long Châu', number: '1800 6928' },
  { id: 'futabus', name: 'FUTA Phương Trang', number: '1900 6067' },
  { id: 'ghn', name: 'Giao Hàng Nhanh', number: '1900 636 677' },
  { id: 'ghtk', name: 'Giao Hàng Tiết Kiệm', number: '1900 6092' },
  { id: 'hdsaison', name: 'HD SAISON', number: '1900 55 88 54' },
  { id: 'hdbank', name: 'HDBank', number: '1900 6060' },
  { id: 'hoanghamobile', name: 'Hoàng Hà Mobile', number: '1900 2091' },
  { id: 'jtexpress', name: 'J&T Express', number: '1900 1088' },
  { id: 'lpbank', name: 'LPBank', number: '024 62 668 668' },
  { id: 'mbbank', name: 'MB Bank', number: '1900 54 54 26' },
  { id: 'mobifone', name: 'MobiFone', number: '1800 1090' },
  { id: 'momo', name: 'MoMo', number: '1900 54 54 41' },
  { id: 'msb', name: 'MSB', number: '1900 6083' },
  { id: 'ninjavan', name: 'Ninja Van', number: '1900 886 877' },
  { id: 'ocb', name: 'OCB', number: '1800 6678' },
  { id: 'petrolimex', name: 'Petrolimex', number: '1900 2828' },
  { id: 'sacombank', name: 'Sacombank', number: '1800 58 58 88' },
  { id: 'samsung', name: 'Samsung', number: '1800 588 889' },
  { id: 'seabank', name: 'SeABank', number: '1900 555 587' },
  { id: 'shb', name: 'SHB', number: '1800 58 88 56' },
  { id: 'techcombank', name: 'Techcombank', number: '1800 588 822' },
  { id: 'tpbank', name: 'TPBank', number: '1900 6036' },
  { id: 'vib', name: 'VIB', number: '1900 2200' },
  { id: 'vietcombank', name: 'Vietcombank', number: '1900 54 54 13' },
  { id: 'vietinbank', name: 'VietinBank', number: '1900 558 868' },
  { id: 'vietlott', name: 'Vietlott', number: '1900 55 88 89' },
  { id: 'viettel', name: 'Viettel', number: '1800 8098' },
  { id: 'vinfast', name: 'VinFast', number: '1900 23 23 89' },
  { id: 'vneid', name: 'VNeID', number: '1900 0368' },
  { id: 'vnpt', name: 'VNPT', number: '1800 1091' },
  { id: 'vpbank', name: 'VPBank', number: '1900 54 54 15' },
  { id: 'winmart', name: 'WinMart', number: '024 7106 6866' },
  { id: 'xanhsm', name: 'Xanh SM', number: '1900 2088' },
  { id: 'zalopay', name: 'Zalopay', number: '1900 54 54 36' },
];

const digitsOf = (number: string): string => number.replace(/\D/g, '');

/** What a link needs to dial {@link hotline}. */
export function dialLink({ number }: Hotline): string {
  return `tel:${digitsOf(number)}`;
}

/** Who published {@link number}, written as `readPhoneNumber` gives it, as their hotline. */
export function hotlineOwner(number: string): Hotline | undefined {
  return HOTLINES.find((hotline) => digitsOf(hotline.number) === number);
}
