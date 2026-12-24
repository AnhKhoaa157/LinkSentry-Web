import evidence from '../../../../backend/src/test/resources/brand-registry-evidence.csv?raw';
import { describe, expect, it } from 'vitest';

import { mentionedSites, namedSites, searchSites } from '@/features/official/findSites';
import { OFFICIAL_SITES } from '@/features/official/officialSites';

const ids = (sites: readonly { id: string }[]) => sites.map(({ id }) => id);

describe('OFFICIAL_SITES', () => {
  it('holds every brand of the server, with the same name and domains', () => {
    const rows = evidence
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map((row) => row.split('|'));
    expect(ids(OFFICIAL_SITES).sort()).toEqual(rows.map(([id = '']) => id).sort());

    for (const [id, name, domains = ''] of rows) {
      const site = OFFICIAL_SITES.find((candidate) => candidate.id === id);
      const official = domains.split(',').filter((domain) => !domain.includes('*'));
      expect(site?.name).toBe(name);
      expect(site?.domains, id).toEqual(expect.arrayContaining(official));
      // An agency also shows the address of its own under gov.vn.
      for (const domain of site?.domains ?? []) {
        expect(official.some((owned) => domain === owned || domain.endsWith('.' + owned))).toBe(true);
      }
    }
  });
});

describe('searchSites', () => {
  it('finds nothing without a letter or digit to look for', () => {
    expect(searchSites('!!!')).toEqual([]);
  });

  it('finds a name by a part of it, without accents or spaces', () => {
    expect(ids(searchSites('Bao hiem xa'))).toEqual(['bhxh']);
    expect(ids(searchSites('sài gòn'))).toEqual(['saigonbank']);
    expect(ids(searchSites('điện lực'))).toEqual(['evn']);
    expect(ids(searchSites('điện máy'))).toEqual(['dienmayxanh']);
    expect(searchSites('khong co noi nay')).toEqual([]);
  });
});

describe('namedSites', () => {
  it('knows a name on its own or in a short question, but not inside other text', () => {
    expect(ids(namedSites('vcb'))).toEqual(['vietcombank']);
    expect(ids(namedSites('trang web chính thức của ngân hàng Techcombank?'))).toEqual(['techcombank']);
    expect(ids(namedSites('hotline ngân hàng BIDV'))).toEqual(['bidv']);
    expect(ids(namedSites('MB Bank'))).toEqual(['mbbank']);
    expect(namedSites('ngân hàng')).toEqual([]);
    expect(namedSites('shopee nói mình trúng thưởng')).toEqual([]);
    expect(namedSites('?')).toEqual([]);
  });
});

describe('mentionedSites', () => {
  it.each([
    ['Vietcombank thông báo tài khoản của bạn bị khóa, gọi ngay 0912345678', ['vietcombank']],
    ['Cháu là cán bộ điện lực, bác còn nợ tiền điện hai tháng', ['evn']],
    ['Dien luc bao cat dien trong 2 gio', ['evn']],
    ['Còn vé tàu Tết giảm 50%, chuyển khoản giữ chỗ ngay', ['dsvn']],
    ['Vexere báo chuyến xe Phương Trang bị huỷ, bấm link để nhận hoàn tiền', ['vexere', 'futabus']],
    ['Bưu điện báo gói hàng của MB Bank gửi chị bị giữ', ['vnpost', 'mbbank']],
  ])('finds who is named in "%s"', (message, expected) => {
    expect(ids(mentionedSites(message))).toEqual(expected);
  });

  it.each([
    'Tài khoản bị khóa, vào https://vietcombank.top.example hoặc vietcombank-vn.top để mở',
    'Chuyển vào 0123456789 Vietcombank giúp em',
    'Mua giúp anh 5 thẻ Viettel 500k rồi chụp mã gửi, hoặc gửi qua MoMo',
    'Lớp múa của bé diễn lúc 18h thứ bảy',
    'Tối nay về tàu nhé, nhà gần đường sắt',
    'Shop giao hàng nhanh giúp em nha',
    'Ở đây có vé xe rẻ, chị Phương Trang chỉ mình đó',
    'Phí booking phòng họp là bao nhiêu em',
    'Kết bạn Zalo để được hỗ trợ',
  ])('leaves "%s" alone', (message) => {
    expect(mentionedSites(message)).toEqual([]);
  });
});
