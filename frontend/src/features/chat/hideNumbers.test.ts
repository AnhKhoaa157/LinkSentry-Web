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
    ['OTP là 482 913 nha', 'OTP là *** nha'],
    ['mã OTP 48-29-13', 'mã OTP ***'],
    ['Thẻ 9704.0512.3456.7890', 'Thẻ ***'],
    ['482913 là mã OTP của tôi', '*** là mã OTP của tôi'],
    ['+84.901.234.567 gọi', '*** gọi'],
    ['(090) 1234567 gọi', '*** gọi'],
    ['Số 090\u00a01234567 gọi', 'Số *** gọi'],
    ['mã xác nhận là 482913'.normalize('NFD'), 'mã xác nhận là ***'],
    ['mật khẩu 6 số của tôi là 123456', 'mật khẩu 6 số của tôi là ***'],
    ['OTP của ngân hàng gửi về máy tôi là 482913', 'OTP của ngân hàng gửi về máy tôi là ***'],
    ['số ０９０１２３４５６７', 'số ***'],
    ['mật khẩu của tôi là Khoa@2024 nha', 'mật khẩu của tôi là *** nha'],
    ['Tôi lỡ nhập mật khẩu Khoa2024! vào web', 'Tôi lỡ nhập mật khẩu *** vào web'],
    ['mk: hoahong', 'mk: ***'],
    ['mật khẩu ngân hàng: meocon rồi sao', 'mật khẩu ngân hàng: *** rồi sao'],
    ['My password is Sun_flower', 'My password is ***'],
    ['Tôi chuyển vào stk 123456 rồi', 'Tôi chuyển vào stk *** rồi'],
    ['số tài khoản: 1234567', 'số tài khoản: ***'],
  ])('hides the number in %j', (text, shown) => expect(hideNumbers(text)).toBe(shown));

  it.each([
    'Tôi mất 100.000.000đ ngày 24-12-2026',
    'Họ đòi 50,000,000 VND trong 24h',
    'Điểm 70/100 nghĩa là gì?',
    'Tổng đài 1900 545426 có thật không?',
    'Gọi 113 hay 156?',
    'OTP là gì? Có 15 kiểu lừa à',
    'Tôi mất 50000000đ hôm qua',
    'Tôi chuyển 20000000 vnd rồi',
    'Tôi đọc OTP rồi mất 500 nghìn',
    'Tôi đọc OTP rồi mất 5000000 đồng',
    'Đọc OTP xong bị trừ 1.250.000đ lúc 14:30',
    'Lộ mật khẩu rồi thì làm gì?',
    'Mật khẩu là gì mà họ hỏi',
    'Lộ mật khẩu xong mất 500k',
    'Lộ mật khẩu lúc 8h30 sáng',
    'Đổi mật khẩu trong 24h được không',
    'Có nên bật mật khẩu 2 lớp không?',
    'I typed my password on a fake page',
    'Lộ OTP thì gọi 1900 545426 được không?',
  ])('leaves %j alone', (text) => expect(hideNumbers(text)).toBe(text));
});
