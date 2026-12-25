import type { Locale } from '@/lib/i18n/locale';

interface Season {
  readonly id: string;
  /** The first day of it, as month and day, so that a later date sorts after it. */
  readonly from: `${number}-${number}`;
  readonly title: Readonly<Record<Locale, string>>;
  /** Stories on the scams page with a few words each: the page itself is not loaded with the home page. */
  readonly stories: ReadonlyArray<readonly [id: string, label: Readonly<Record<Locale, string>>]>;
}

/** What people here do in each part of the year, which is what scams then ask them for. In order of the year. */
export const SEASONS: readonly Season[] = [
  {
    id: 'spring',
    from: '02-21',
    title: { vi: 'Đầu năm nên để ý', en: 'Early in the year, watch for' },
    stories: [
      ['fortune', { vi: 'Cúng giải hạn qua mạng', en: 'Rituals sold online' }],
      ['invest', { vi: 'Đầu tư lãi cao', en: 'High-return investments' }],
      ['abroad', { vi: 'Đi làm nước ngoài', en: 'Jobs abroad' }],
      ['land', { vi: 'Đặt cọc đất giá rẻ', en: 'Deposits on cheap land' }],
    ],
  },
  {
    id: 'summer',
    from: '05-01',
    title: { vi: 'Mùa hè nên để ý', en: 'In summer, watch for' },
    stories: [
      ['ticket', { vi: 'Vé, phòng và tour giá rẻ', en: 'Cheap tickets, rooms and tours' }],
      ['job', { vi: 'Việc làm thêm mùa hè', en: 'Summer jobs' }],
      ['vote', { vi: 'Nhờ bình chọn cho bé', en: 'Votes for a child' }],
      ['utility', { vi: 'Dọa cắt điện, cắt nước', en: 'Threats to cut the power' }],
    ],
  },
  {
    id: 'school',
    from: '07-16',
    title: { vi: 'Mùa nhập học nên để ý', en: 'When school starts, watch for' },
    stories: [
      ['rent', { vi: 'Cọc phòng trọ trước khi xem', en: 'Paying for a room unseen' }],
      ['job', { vi: 'Việc làm thêm cho sinh viên', en: 'Student jobs' }],
      ['hospital', { vi: 'Báo con đang cấp cứu', en: 'Your child is in hospital' }],
      ['abroad', { vi: 'Du học, làm visa trọn gói', en: 'Study abroad and visas' }],
    ],
  },
  {
    id: 'autumn',
    from: '10-01',
    title: { vi: 'Những tháng cuối năm nên để ý', en: 'Late in the year, watch for' },
    stories: [
      ['charity', { vi: 'Quyên góp mùa bão lũ', en: 'Flood donations' }],
      ['shop', { vi: 'Hàng giảm giá sốc', en: 'Shocking discounts' }],
      ['delivery', { vi: 'Phí giao hàng lạ', en: 'Unknown delivery fees' }],
      ['prize', { vi: 'Trúng thưởng cuối năm', en: 'Year-end prizes' }],
    ],
  },
  {
    id: 'tet',
    from: '12-15',
    title: { vi: 'Dịp Tết nên để ý', en: 'Around Lunar New Year, watch for' },
    stories: [
      ['cash', { vi: 'Đổi tiền mới, tiền lì xì', en: 'New banknotes for gifts' }],
      ['ticket', { vi: 'Vé tàu xe, vé máy bay Tết', en: 'Train, bus and plane tickets' }],
      ['benefit', { vi: 'Quà Tết, tiền hỗ trợ', en: 'Holiday gifts and aid' }],
      ['fireworks', { vi: 'Pháo hoa bán trên mạng', en: 'Fireworks sold online' }],
    ],
  },
];

/** The season that {@link date} falls in, by the calendar of the device. */
export function seasonOf(date: Date): Season {
  const day = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  // January belongs to the season that began in December.
  return (SEASONS.findLast((season) => season.from <= day) ?? SEASONS.at(-1)) as Season;
}
