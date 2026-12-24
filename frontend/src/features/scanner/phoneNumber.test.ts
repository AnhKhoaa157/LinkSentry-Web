import { describe, expect, it } from 'vitest';

import { findCostlyNumbers, readPhoneNumber } from '@/features/scanner/phoneNumber';

describe('readPhoneNumber', () => {
  it.each([
    ['0912 345 678', 'mobile', '0912345678'],
    ['+84 912.345.678', 'mobile', '0912345678'],
    ['+84 (0)912 345 678', 'mobile', '0912345678'],
    ['84912345678', 'mobile', '0912345678'],
    ['tel:+84912345678', 'mobile', '0912345678'],
    ['(024) 3825-1234', 'landline', '02438251234'],
    ['1900 1234', 'paidHotline', '19001234'],
    ['+84 1900 545413', 'paidHotline', '1900545413'],
    ['18001091', 'freeHotline', '18001091'],
    ['113', 'emergency', '113'],
    ['SĐT: 0912 345 678', 'mobile', '0912345678'],
    ['Hotline 1900 1234', 'paidHotline', '19001234'],
    ['0912345678 (Zalo)', 'mobile', '0912345678'],
    ['(+84) 912345678', 'mobile', '0912345678'],
    ['O912 345 678', 'mobile', '0912345678'],
    ['156', 'report', '156'],
    ['0123 456 7890', 'unknown', '01234567890'],
    ['99999', 'unknown', '99999'],
    ['912 345 678', 'unknown', '912345678'],
    ['482913', 'code', '482913'],
    ['4111 1111 1111 1111', 'card', '4111111111111111'],
    ['9704 2292 1234 5678', 'card', '9704229212345678'],
    ['4111 1111 1111 1112', 'account', '4111111111111112'],
    ['1903 6512 3456 78', 'account', '19036512345678'],
    ['079203001234', 'account', '079203001234'],
    // Not a call to Russia.
    ['0071000123456', 'account', '0071000123456'],
    ['+7 916 123 45 67', 'foreign', '+79161234567'],
    ['007 916 123 45 67', 'foreign', '+79161234567'],
  ])('reads %s', (text, kind, number) => {
    expect(readPhoneNumber(text)).toMatchObject({ kind, number });
  });

  it.each([
    ['+855 12 345 678', 'KH'],
    ['00855 12 345 678', 'KH'],
    ['+95 9 123 456 78', 'MM'],
    ['+371 2123 4567', 'LV'],
    ['+44 20 7946 0958', 'GB'],
    // Shared by the United States, Canada and others.
    ['+1 202 555 0143', undefined],
  ])('names the region of %s', (text, region) => {
    expect(readPhoneNumber(text)).toMatchObject({ kind: 'foreign', region });
  });

  it.each([
    '',
    'https://a.example',
    '192.168.1.1',
    '22/12/2026',
    '22.12.2026',
    '10.000.000',
    'Gọi 0912345678',
    '12',
  ])('leaves %j alone', (text) => {
    expect(readPhoneNumber(text)).toBeNull();
  });
});

describe('findCostlyNumbers', () => {
  it.each([
    ['Goi ngay +855 12 345 678 de nhan thuong', '+85512345678', 'foreign'],
    ['Lien he (+44) 7911 123456.', '+447911123456', 'foreign'],
    ['Call +1 202 555 0143 now', '+12025550143', 'foreign'],
    ['Soan tin hoac goi 1900 1234, 8000d/phut', '19001234', 'paidHotline'],
  ])('finds the number in "%s"', (message, number, kind) => {
    expect(findCostlyNumbers(message)).toMatchObject([{ number, kind }]);
  });

  it.each([
    'TK 0123456789 +12.500.000 VND luc 10:30',
    'So du +1 200 000 d',
    'PS: +85512345678 VND',
    'Goi 0912 345 678 hoac +84 912 345 678',
    'Ma don 19001234567890',
    'Tong dai 1800 1234 mien phi',
    'https://wa.me/+85512345678',
    'Tang +123456789%',
  ])('leaves "%s" alone', (message) => {
    expect(findCostlyNumbers(message)).toEqual([]);
  });

  it('names a number once', () => {
    expect(findCostlyNumbers('+855 12 345 678 / +85512345678')).toHaveLength(1);
  });
});
