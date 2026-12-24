import { describe, expect, it } from 'vitest';

import { hideNumbers } from '@/features/chat/hideNumbers';

describe('hideNumbers', () => {
  it.each([
    ['Thẻ 4111 1111 1111 1111 bị trừ tiền', 'Thẻ *** bị trừ tiền'],
    ['Tôi chuyển vào stk 0011001234567, giờ sao?', 'Tôi chuyển vào stk ***, giờ sao?'],
    ['Số 0901234567 gọi tôi', 'Số *** gọi tôi'],
    ['Số 0901.234.567 gọi tôi', 'Số *** gọi tôi'],
    ['+84 901 234 567 là ai?', '*** là ai?'],
    ['CCCD 079-123-456-789.', 'CCCD ***.'],
    ['Tôi lỡ đọc mã OTP là 482913 rồi', 'Tôi lỡ đọc mã OTP là *** rồi'],
    ['mật khẩu của tôi: 1234', 'mật khẩu của tôi: ***'],
    ['My CVV is 123', 'My CVV is ***'],
  ])('hides the number in %j', (text, shown) => expect(hideNumbers(text)).toBe(shown));

  it.each([
    'Tôi mất 100.000.000đ ngày 24-12-2026',
    'Họ đòi 50,000,000 VND trong 24h',
    'Điểm 70/100 nghĩa là gì?',
    'Tổng đài 1900 545426 có thật không?',
    'Gọi 113 hay 156?',
    'OTP là gì? Có 15 kiểu lừa à',
  ])('leaves %j alone', (text) => expect(hideNumbers(text)).toBe(text));
});
