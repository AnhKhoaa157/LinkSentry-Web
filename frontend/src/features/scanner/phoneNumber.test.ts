import { describe, expect, it } from 'vitest';

import { readPhoneNumber } from '@/features/scanner/phoneNumber';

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
    ['156', 'report', '156'],
    ['0123 456 7890', 'unknown', '01234567890'],
    ['99999', 'unknown', '99999'],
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

  it.each(['', 'https://a.example', '192.168.1.1', '22/12/2026', '22.12.2026', 'Gọi 0912345678', '12'])(
    'leaves %j alone',
    (text) => {
      expect(readPhoneNumber(text)).toBeNull();
    },
  );
});
