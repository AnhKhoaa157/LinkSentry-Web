import { describe, expect, it } from 'vitest';

import { joinWrappedLinks } from '@/features/scanner/ocr/joinWrappedLinks';

describe('joinWrappedLinks', () => {
  it.each([
    [
      'Truy cập https://vietcombank.xac-\nminh.top/login và nhập',
      'Truy cập https://vietcombank.xac-minh.top/login và nhập',
    ],
    ['Vào http://a-b.top/nhan-\nqua-\ntet ngay', 'Vào http://a-b.top/nhan-qua-tet ngay'],
    ['Mở https://vietcombank.xacthuc.to\np/login ngay', 'Mở https://vietcombank.xacthuc.top/login ngay'],
    // The next sentence is not part of the link.
    ['Xem tại https://a-b.top\nVui lòng làm ngay', 'Xem tại https://a-b.top Vui lòng làm ngay'],
    ['Xem https://a-b.top/\nđể nhận quà', 'Xem https://a-b.top/ để nhận quà'],
    ['https://a-b.top/x\nhttps://c-d.top/y', 'https://a-b.top/x https://c-d.top/y'],
    ['làm việc -\ntại nhà\n\n09:41', 'làm việc - tại nhà 09:41'],
    ['', ''],
  ])('reads %j', (text, expected) => {
    expect(joinWrappedLinks(text)).toBe(expected);
  });
});
