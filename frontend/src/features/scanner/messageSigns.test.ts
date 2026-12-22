import { describe, expect, it } from 'vitest';

import { messageSigns } from '@/features/scanner/messageSigns';

describe('messageSigns', () => {
  it.each([
    [
      'Vietcombank: Tai khoan cua quy khach bi tam khoa. Vui long truy cap vcb-xacthuc.top de xac minh trong vong 24h, nhap ma OTP.',
      ['secret', 'login', 'threat', 'hurry'],
    ],
    [
      'Chị ơi, shop chuyển khoản nhầm. Chị đọc giúp em mã xác thực vừa gửi về máy để em hoàn tiền nhé',
      ['secret', 'pay', 'prize'],
    ],
    [
      'Chúc mừng bạn đã trúng thưởng xe SH 125i. Vui lòng nộp phí hồ sơ 2.000.000đ để nhận thưởng.',
      ['pay', 'prize'],
    ],
    [
      'Tuyển cộng tác viên làm việc tại nhà, việc nhẹ lương cao, thu nhập 500k/ngày. Kết bạn Zalo 0901234567',
      ['easyMoney', 'moveChat'],
    ],
    [
      'Mẹ ơi con đổi số mới, điện thoại con hỏng rồi. Mẹ chuyển khoản gấp cho con 5 triệu đóng tiền học',
      ['pay', 'relative'],
    ],
    [
      'Anh liên quan đến đường dây rửa tiền, đã có lệnh bắt. Không được nói với ai trong gia đình, giữ bí mật điều tra.',
      ['hide', 'threat'],
    ],
    [
      'EVN: Quy khach no tien dien, se cat dien trong hom nay. Tai ung dung tai evnspc-cskh.top/evn.apk de thanh toan',
      ['app', 'threat', 'hurry'],
    ],
    [
      'Can bo phuong moi anh cap nhat VNeID, vui long cai dat ung dung Dich vu cong theo huong dan qua Zalo',
      ['app', 'official', 'moveChat'],
    ],
    [
      'Your account has been suspended. Confirm your password within 24 hours at https://paypa1-help.xyz/login',
      ['secret', 'threat', 'hurry'],
    ],
    [
      'Techcombank: tai khoan dang duoc mo tren thiet bi khac. Neu khong phai ban hay dang nhap tai tcb-huy.top',
      ['login', 'threat'],
    ],
    [
      'Ban duoc duyet vay 50 trieu, khong can the chap, chi can dong 500k phi ho so vao so tai khoan nay',
      ['pay', 'easyMoney'],
    ],
  ])('names what stands out in %j', (message, signs) => {
    expect(messageSigns(message)).toEqual(signs);
  });

  it.each([
    'VCB: Tuyet doi KHONG cung cap ten dang nhap, mat khau, OTP cho bat ky ai, ke ca nhan vien ngan hang.',
    'Quý khách không cung cấp mã OTP, mật khẩu cho người khác dưới mọi hình thức.',
    'Ma OTP cua quy khach la 482913, hieu luc 2 phut. Nhap ma de xac nhan giao dich. KHONG chia se ma nay.',
    'Đừng gửi mã OTP cho ai, kể cả người tự xưng là công an.',
    'Your verification code is 482913. Do not share it with anyone, we will never ask for it.',
    'Không tiết lộ mật khẩu cho người khác.',
    'TK 0123456789 +500,000VND luc 08:15 22/12. SD 1,250,000VND. ND NGUYEN VAN A chuyen tien an trua',
    'Bạn đã chuyển khoản thành công 200.000đ tới NGUYEN VAN B. Cảm ơn bạn đã dùng dịch vụ.',
    'Don hang 8812 dang giao, shipper se goi trong sang mai. Cam on quy khach da mua hang.',
    'Phòng khám đa khoa Hoà Bình nhắc lịch khám của bạn lúc 9h sáng thứ Hai, vui lòng đến đúng giờ.',
    'Khoa Thể thao trường mình họp lớp cuối tuần này nha, ai đi thì nhắn tin cho Lan',
    'Chiều nay đi ăn không? Tao đặt bàn rồi, 7h tối ở quán cũ nhé.',
    'MB: Quy khach da dang nhap thanh cong tren iPhone 15. Neu khong phai Quy khach, goi 1900545426.',
    'EVN: tam ngung cung cap dien khu vuc phuong 5 tu 8h den 11h ngay 24/12 de bao tri luoi dien.',
    'Bộ Công an khuyến cáo: không cài ứng dụng lạ, không chuyển tiền theo yêu cầu của người tự xưng công an.',
    'Người nộp thuế chỉ tải ứng dụng eTax Mobile trên App Store hoặc Google Play.',
    'Ngân hàng không bao giờ yêu cầu khách hàng cung cấp mật khẩu, mã OTP qua điện thoại hay tin nhắn.',
    'Em gửi anh báo cáo tháng 12, anh xem giúp em trước 5h chiều nay nhé.',
    'Anh ơi 9h mai họp nhé, link đây: https://meet.google.com/abc-defg-hij',
    'OTP is wrong, see you at the usual place after work tomorrow',
  ])('stays silent for %j', (message) => {
    expect(messageSigns(message)).toEqual([]);
  });

  it('reads a request that starts with "if it was not you"', () => {
    expect(messageSigns('Neu khong phai ban dang nhap vui long nhap ma OTP de huy giao dich nay')).toContain(
      'secret',
    );
  });

  it('reads the message, not the words of its links', () => {
    expect(
      messageSigns('Xem giup minh link nay voi https://nhan-qua.top/trung-thuong/nhap-ma-otp nha'),
    ).toEqual([]);
    expect(messageSigns('Xem giup minh link nay voi nhan-qua.top/trung-thuong nha')).toEqual([]);
  });

  it.each(['', 'https://example.com', 'bị khóa tài khoản', 'vcb-xacthuc.top trong hom nay'])(
    'needs a message, unlike %j',
    (text) => {
      expect(messageSigns(text)).toEqual([]);
    },
  );

  it('does not slow down on long text', () => {
    const start = performance.now();
    messageSigns('cung cap a b c d e '.repeat(20_000));
    messageSigns('khong '.repeat(50_000));
    messageSigns('vui long hay yeu cau '.repeat(20_000));
    expect(performance.now() - start).toBeLessThan(2_000);
  });
});
