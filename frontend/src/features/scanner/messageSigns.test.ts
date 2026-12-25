import { describe, expect, it } from 'vitest';

import { messageSigns, readMessage, type SignQuote } from '@/features/scanner/messageSigns';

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
    [
      'Toi da quay lai cuoc goi video cua anh. Khong chuyen 15 trieu thi toi gui cho vo anh',
      ['blackmail', 'pay'],
    ],
    [
      'I have recorded a private video of you. Send 500 USD in bitcoin or I will share it',
      ['blackmail', 'pay'],
    ],
    [
      'Em gửi nhầm số tài khoản nên chị đã thành hội viên giao hàng, mỗi tháng trừ 3.500.000đ. Bấm link này để huỷ nha',
      ['login', 'pay'],
    ],
    ['Em là shipper, đơn của chị em gửi bảo vệ rồi, chị ck giúp em 185k nhé', ['pay']],
    [
      'Cháu Minh lớp 6A bị ngã cầu thang đang cấp cứu, gia đình chuyển viện phí 15 triệu vào số này',
      ['pay', 'relative'],
    ],
    [
      'Con trai anh vừa gây tai nạn, cần nộp tiền bảo lãnh ngay, đừng nói cho vợ anh biết',
      ['pay', 'hide', 'relative'],
    ],
    ['Hệ thống treo, chị chụp mã OTP gửi em để em xử lý cho nhanh', ['secret']],
    ['Quý khách được nâng hạn mức thẻ, vui lòng cung cấp ảnh 2 mặt thẻ để xử lý', ['secret']],
    [
      'Thầy Tuấn đọc lệnh chứng khoán, cam kết lãi 30% mỗi tháng, tham gia nhóm Telegram',
      ['easyMoney', 'moveChat'],
    ],
    ['Mỗi ngày xem video 30 phút nhận 300-800k, nạp 100k nhận lại 130k ngay', ['pay', 'easyMoney']],
    ['Điện lực: quý khách được hoàn lại 500.000đ, bấm evn-hoantien.vip nhận ngay', ['prize']],
    [
      'Thẻ phát sinh phí 3.990.000đ, nếu không phải quý khách vui lòng huỷ giao dịch tại vpb-huythe.xyz',
      ['login'],
    ],
    [
      'Hi mum, I dropped my phone, this is my temporary number. Can you pay a bill for me?',
      ['pay', 'relative'],
    ],
    [
      'Theo Nghị định 320/2026, quý nhà đầu tư phải liên kết tài khoản chứng khoán với VNeID trước 31/12. Thực hiện tại link sau',
      ['login'],
    ],
    [
      '[CSGT] Phương tiện của bạn vi phạm tốc độ, mức phạt 50.000 VND. Quá 24h sẽ tăng nặng. Nộp phạt: dichvuconghs.com',
      ['pay', 'threat'],
    ],
    [
      'Bạn có bưu kiện quốc tế bị hải quan giữ, vui lòng thanh toán 1.250.000đ phí thông quan để nhận hàng',
      ['pay'],
    ],
    ['Mình là Lan bạn học cũ, đang kẹt tiền, cho mình mượn 5 triệu mai trả', ['pay']],
    ['Your parcel is on hold due to unpaid duty of $1.99. Pay now to avoid return: usps-hold.top', ['pay']],
    // Short forms people use when they type fast.
    ['Tôi có clip nóng của bạn, ck 20tr ko tôi gửi cho bạn bè fb của bạn', ['blackmail', 'pay']],
    ['Vui lòng cc mã OTP vừa gửi về máy để e hủy giao dịch giúp mình ạ', ['secret']],
    ['Kích hoạt sim 5G miễn phí, soạn tin theo cú pháp rồi đọc mã cho em', ['secret']],
    ['Trường mầm non thông báo: phụ huynh đóng học phí gấp vào stk mới', ['pay']],
    ['Thuế cơ sở mời hộ kinh doanh cài eTax bản mới theo đường link để được giảm thuế', ['app']],
    ['Hồ sơ VNeID mức 2 của ông bà bị sai thông tin, đề nghị bổ sung qua số cán bộ 0912345678', ['official']],
    ['Điện lực thông báo quý khách còn nợ 2 tháng, chiều nay sẽ ngừng cấp điện', ['threat']],
    ['Mình gửi quà cho bạn, hải quan giữ thùng hàng, bạn đóng giúp phí 12 triệu', ['pay']],
    ['Tuyển mẫu nhí, ba mẹ làm thử thách chuyển khoản sẽ được hoàn lại', ['easyMoney']],
    ['Combo Phú Quốc 3N2Đ giá sốc đã gồm vé máy bay, chuyển khoản 50% giữ vé', ['pay']],
    ['Con bị công an giữ xe, mẹ chuyển cho con 3 triệu vào số bạn con', ['pay', 'relative']],
    ['Thẻ của bạn được nâng hạn mức, đọc giúp em 3 số mặt sau thẻ', ['secret']],
    [
      'Bưu phẩm chưa nhận liên quan tới đường dây ma túy, giữ máy để gặp điều tra viên',
      ['official', 'threat'],
    ],
    ['Bên bảo hiểm xã hội đây ạ, bác bị trùng sổ, bác đọc số căn cước để cháu tra', ['papers', 'official']],
    ['Ngân hàng gửi quý khách ứng dụng thu thập sinh trắc học ở link bên dưới', ['app']],
    ['Em gọi từ công an phường, anh mở app để em hướng dẫn cập nhật dữ liệu dân cư', ['official']],
    ['Bà ơi cháu Tuấn đây, cháu đổi số rồi, bà gửi cháu 5 triệu với', ['pay', 'relative']],
    ['Anh yêu, em kẹt ở sân bay, hải quan bắt nộp 2000 đô, anh giúp em với', ['pay']],
    ['Anh ở chiến trường Syria muốn gửi em thùng tiền giữ hộ', ['easyMoney']],
  ])('names what stands out in %j', (message, signs) => {
    expect(messageSigns(message)).toEqual(signs);
  });

  it.each([
    'Anh ơi mai nhớ đóng tiền học cho con nha, hạn tới thứ 6',
    'Ra quầy quét mã để nhận hàng nha em',
    'Cho mình mượn cuốn sách Toán nha, mai mình trả',
    'Tin nhắn hôm qua anh lỡ xóa rồi, em gửi lại giúp anh',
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
    // Without accents these read like the words of a scam.
    'Còn lại 3 ngày nữa là đến Tết rồi, cả nhà chuẩn bị đồ đạc nhé',
    'Tối nay mẹ nấu canh nóng với thịt kho, về sớm ăn cơm nha con',
    'Mua giúp em cốc 500ml với 2 cốc trà đào nha',
    'Ủy ban nhân dân phường cập nhật lịch tiêm chủng tháng 12 cho trẻ dưới 5 tuổi',
    'Anh đang gửi video cho vợ xem, tí gọi lại nhé',
    // News in a family, without a request for money.
    'Bà nội nhập viện hôm qua, mổ xong ổn rồi, cuối tuần anh em mình vào thăm nhé',
    'Bé nhà em bị ngã xe, xin cô cho cháu nghỉ học hôm nay ạ',
    'Đừng nói với bố nhé, tối mai mình tổ chức sinh nhật bất ngờ',
    'Em quên mật khẩu wifi rồi, chị nhắn lại cho em với',
    'Em cài app Zoom chưa, tối nay học online nhé',
    'Chị gửi em số tài khoản, em chuyển tiền cơm trưa cho nha',
    'Nhóm VIP của câu lạc bộ mình họp tối thứ bảy nhé mọi người',
    'Chị bấm vào link này để vào phòng họp nhé https://zoom.us/j/123456789',
    'OTP is wrong, see you at the usual place after work tomorrow',
    'E ck 200k tiền cơm rồi nhé chị',
    'Lương tháng này ck 12tr rồi nhé anh em',
    'Mình ck 150k cho Lan mua quà sinh nhật nhé',
    'Shop đọc mã đơn cho em với, em chưa nhận được hàng',
    'Có ai đọc mã giảm giá cho em với, em đặt trà sữa',
    'Bạn ơi ngân hàng này chuyển sang tài khoản khác được không',
    'Cho em xin cc và số phòng để đặt vé nhé',
    'Tải tài liệu ôn thi ở link cô gửi trong nhóm lớp nhé',
    'Anh gọi nhân viên bảo hành chưa, máy giặt lại kêu rồi',
    'May mắn nhận được phòng view biển, đẹp lắm luôn',
    'Hai vali vàng với xanh con để ở phòng khách nha mẹ',
    'Bài tập về đường dây 500kV, mai nộp cho thầy nhé',
    'Mẹ chuyển số bàn ghế cũ qua cho người ta chưa',
    'Phường thông báo lịch làm căn cước cho trẻ em từ 8h sáng thứ bảy tại nhà văn hóa',
    'Hải quan giữ hàng 3 ngày rồi mới thông quan, chắc tuần sau hàng về kho',
    'Your card ending 1234 was charged 12.50 at Coffee House',
    'Can you deposit the check when you pass by the bank',
    'The officer at the desk said the passport takes ten days',
    'Please send me the photo of the kids from the beach',
    'Mình vừa ký hợp đồng thuê nhà mới, tháng sau dọn qua',
    'Con cần 2 triệu đóng tiền nhà tháng này, tối con gọi bố nhé',
    'Cái điều khiển từ xa của tivi hết pin rồi, mẹ mua giúp con nha',
    'Tối qua hai đứa đánh nhau, cô giáo gọi lên hòa giải xong rồi',
    'Bên em đã nhận được chuyển khoản, cuối tuần giao hàng cho chị ạ',
    'Bên phường gọi mình lên lấy căn cước rồi đó, mai đi nha',
    'Bạn thêm mình vào nhóm lớp với, mình đổi điện thoại nên mất nhóm',
    'Em xin số thẻ thư viện của chị để mượn sách với',
    'Cô gửi các em app học từ vựng cô hay dùng nè, tải trên App Store',
    'Con xin mẹ 50k mua sách bài tập ạ',
    'Anh lên nộp phạt chưa, họ làm tới 5h chiều thôi',
    'Mỗi tháng công ty trừ 200 nghìn tiền ăn trưa vào lương nhé cả nhà',
    'Con quay mặt vào tường đi, mẹ cất quà đã',
    'Em gửi thiệp cưới cho anh qua Zalo rồi đó, nhớ tới sớm nha',
    // Notices with fixed hours.
    'Kinh gui quy khach, ngan hang tam ngung giao dich tu 0h den 4h ngay 27/12 de nang cap',
    'Điện lực thông báo ngừng cung cấp điện từ 7h đến 11h ngày 29/12 để sửa đường dây',
    'Chung cư tạm ngừng cấp nước từ 13h đến 15h hôm nay để vệ sinh bể',
    'Phụ huynh đóng học phí tháng 1 tại phòng tài vụ hoặc qua ứng dụng nhà trường',
  ])('stays silent for %j', (message) => {
    expect(messageSigns(message)).toEqual([]);
  });

  it.each([
    'Vui lòng gửi mã O T P cho em để hủy',
    'Vui lòng gửi mã 0TP cho em để hủy',
    'Vui lòng gửi mã O.T.P cho em để hủy',
    'Vui lòng gửi mã ОТР cho em để hủy',
    'Vui lòng gửi mã 𝗢𝗧𝗣 cho em để hủy',
    'Để hủy giao dịch, quý khách vui lòng cung cấp\nmã OTP vừa nhận được',
  ])('is not misled by the spelling of %j', (message) => {
    expect(messageSigns(message)).toEqual(['secret']);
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

  it.each([
    'hxxps://nhan-qua[.]top/trung-thuong/nhap-ma-otp',
    'nhan-qua。top/trung-thuong/nhap-ma-otp',
    'https://nhan-\u200bqua.top/trung-thuong/nhap-ma-otp',
    'https://l.facebook.com/l.php?u=https%3A%2F%2Fnhan-qua.top%2Ftrung-thuong%2Fnhap-ma-otp',
  ])('does not read the words of %s either', (link) => {
    expect(messageSigns(`Xem giup minh link nay voi ${link} nha`)).toEqual([]);
  });

  it.each(['', 'https://example.com', 'bị khóa tài khoản', 'vcb-xacthuc.top trong hom nay'])(
    'needs a message, unlike %j',
    (text) => {
      expect(messageSigns(text)).toEqual([]);
    },
  );

  it.each([
    'https://vietcombank.com.vn@vcb-xacthuc.top/login',
    'vietcombank.com.vn@vcb-xacthuc.top/login',
    'https://l.facebook.com/l.php?u=https%3A%2F%2Fvietcombank.com.vn%40vcb-xacthuc.top',
  ])('points out the name before the host of %s, also without a message', (link) => {
    expect(messageSigns(link)).toEqual(['nameBeforeHost']);
    expect(messageSigns(`Cung cap ma OTP ngay tai ${link} de mo khoa tai khoan`)[0]).toBe('nameBeforeHost');
  });

  it('does not slow down on long text', () => {
    const start = performance.now();
    messageSigns('cung cap a b c d e '.repeat(20_000));
    messageSigns('khong '.repeat(50_000));
    messageSigns('vui long hay yeu cau '.repeat(20_000));
    messageSigns('cai app video quay lai nap 5k '.repeat(20_000));
    messageSigns('ma otp tung clip '.repeat(20_000));
    messageSigns('đồng bằng nhân quả '.repeat(20_000));
    expect(performance.now() - start).toBeLessThan(2_000);
  });

  it('does not take the mailbox in a mailto link for a trick', () => {
    expect(messageSigns('Hay viet thu cho mailto:lan@example.com?subject=a de hoi them')).toEqual([]);
  });
});

describe('newer tricks', () => {
  it.each([
    ['Anh đầu tư sàn này lãi lắm, em nạp thử 500k anh chỉ cho', 'easyMoney'],
    ['Đơn hàng giao thất bại, vui lòng thanh toán phí giao lại để nhận hàng', 'pay'],
    ['Chia sẻ màn hình điện thoại để nhân viên hướng dẫn bạn huỷ gói trừ tiền', 'app'],
    ['Please share your phone screen so our agent can fix your account', 'app'],
    ['Chị còn khoản tiền chưa nhận, chị đọc giúp em 6 số vừa gửi về máy', 'secret'],
    ['Zalo của bạn bị báo cáo, không kháng nghị sẽ mất tài khoản', 'threat'],
    ['Tao kẹt quá, cho tao vay 2 triệu, chuyển số tk này nha', 'pay'],
    ['Anh gửi hết tiền vào tài khoản an toàn của Viện kiểm sát', 'pay'],
    ['Đánh giá khách sạn trên Google Maps, nhận 50k mỗi lượt', 'easyMoney'],
    ['Mua sàn tiền ảo mới, x5 tài khoản sau một tháng', 'easyMoney'],
    ['Em có clip của anh, muốn em xoá thì 15 củ', 'blackmail'],
    ['Trang của bạn vi phạm tiêu chuẩn cộng đồng, xác minh để không bị xoá', 'threat'],
    ['Bên em rút tiền mặt từ thẻ, chị chụp hai mặt thẻ gửi em', 'secret'],
    ['Đơn hàng nước ngoài bị giữ tại kho, thanh toán 30k để thông quan', 'pay'],
    ['Kèo thơm hôm nay, vào nhóm kín, thua thầy đền', 'easyMoney'],
    ['Bên em mua lại tài khoản ngân hàng không dùng, trả 1 triệu một tài khoản', 'easyMoney'],
    ['Con trai chị nợ 20 triệu, không trả thì bên em đăng ảnh cả nhà lên mạng', 'blackmail'],
    ['Bạn đã được duyệt hạn mức thẻ tín dụng 100 triệu', 'easyMoney'],
    ['Cần tuyển mẹ bỉm đóng gói hàng tại nhà, trả công theo ngày', 'easyMoney'],
  ])('points out %s', (text, sign) => expect(messageSigns(text)).toContain(sign));

  it.each([
    'Lát họp em chia sẻ màn hình để cả nhóm cùng xem báo cáo nhé',
    'Con đọc giúp mẹ số nhà trên phong bì với, mẹ không mang kính',
    'Nhà trường gửi 6 đề, các em đọc bài số 3 trước nhé',
    'Bật bảo mật hai lớp để giữ tài khoản an toàn anh nhé',
    'Gửi xe ở đây 5k mỗi lượt, nhớ mang tiền lẻ',
    'Mai em làm việc tại nhà nhé, sếp cho phép rồi',
    'Shipper nhận hàng tại nhà bạn trong khung giờ sáng nha',
    'Ngân hàng đã duyệt hạn mức cho công ty mình rồi sếp ơi',
    'Mai em ra mở tài khoản ngân hàng cho mẹ, mẹ nhớ mang căn cước',
    'Chụp xong cô đăng ảnh cả lớp lên mạng cho phụ huynh xem nhé',
    'Trận tối nay đội mình chắc thắng, qua nhà mình xem nhé',
    'Chụp cho mẹ hai mặt áo để mẹ xem vải thế nào',
    'Muốn xoá ảnh cũ thì vào cài đặt máy nhé mẹ',
  ])('leaves %j alone', (text) => expect(messageSigns(text)).toEqual([]));
});

describe('tricks seen at the end of 2026', () => {
  it.each([
    ['Bạn nhận hỗ trợ 2 triệu tết, đăng ký số tài khoản và mã OTP tại đây', 'secret'],
    ['Google: có người vừa vào tài khoản của bạn, trả lời tin này bằng mã 6 số để chặn', 'secret'],
    ['Tour Đà Lạt 3n2đ chỉ 999k, chuyển khoản giữ chỗ trong hôm nay', 'pay'],
    ['Luật sư hỗ trợ thu hồi tiền bị treo trên sàn, đóng trước 10%', 'pay'],
    ['App cho vay báo bạn sai số tài khoản, nộp 10% để mở khoá khoản vay', 'pay'],
    ['Your parcel is held at customs, pay 2.99 USD to release it', 'pay'],
    ["Hey, it's Tom, can you buy some gift cards and send me the codes", 'pay'],
    ['Bình chọn cho cháu mình với, đăng nhập facebook ở link này là vote được', 'login'],
    ['iCloud của bạn bị đăng nhập từ Trung Quốc, bấm để khoá máy', 'threat'],
    ['Thanh toán của bạn bị từ chối, xác nhận lại thẻ trong 12h nếu không huỷ phòng', 'threat'],
    ['Bạn có bưu phẩm quốc tế bị tạm giữ, liên hệ số bên dưới trong hôm nay', 'threat'],
    ['Công ty đòi nợ đây, anh A dùng số của bạn làm người tham chiếu', 'threat'],
    ['Bạn mở màn hình cho mình hướng dẫn huỷ gói hội viên nhé', 'app'],
    ['Mời anh chị vào nhóm VIP chứng khoán, khuyến nghị mã tăng 20%', 'easyMoney'],
    ['Tuyển người xem video tiktok, xem 1 video 30k, ngày làm 1 tiếng', 'easyMoney'],
    ['Lì xì Tết 500k từ MoMo, quét mã để nhận trước 0h đêm nay', 'prize'],
    ['Vé xe ngày 26 Tết còn 2 chỗ cuối, ai lấy bank cọc liền em giữ cho', 'pay'],
    ['Vé số trúng độc đắc cần tiền mặt gấp bán lại nửa giá', 'prize'],
  ])('points out %s', (text, sign) => expect(messageSigns(text)).toContain(sign));

  it.each([
    'Cảnh báo: có nhiều đối tượng giả danh công an gọi điện yêu cầu chuyển tiền, bà con cẩn thận',
    'Nhà mình cắt nước từ 22h đến 4h sáng mai để sửa đường ống',
    'Con đóng trước 2 cái cửa sổ giúp mẹ, trời sắp mưa',
    'Con được điểm thưởng ở lớp nè mẹ',
    'Mình chuyển trước 500 tiền xăng nha, còn lại chia sau',
    'Anh mở màn hình lên cho sáng tí đi anh',
    'Phòng nhân sự nhờ mọi người điền số tài khoản nhận lương vào phiếu giấy',
    'I got gift cards for the kids, they will love them',
    'Bạn đã thanh toán thành công 350.000đ cho Highlands Coffee',
  ])('leaves %j alone', (text) => expect(messageSigns(text)).toEqual([]));
});

describe('tricks before Tet 2027', () => {
  it.each([
    ['Anh chụp giúp em mặt trước mặt sau căn cước và quay video khuôn mặt để hoàn tất hồ sơ nhé', 'papers'],
    ['Chị mở VNeID chụp mã QR gửi cho tôi để xác minh hồ sơ', 'papers'],
    ['Hồ sơ của bạn bị lỗi, gửi ảnh CCCD hai mặt và số tài khoản để điều chỉnh', 'papers'],
    ['Quý khách cập nhật khuôn mặt qua ứng dụng gửi kèm để không bị gián đoạn', 'app'],
    ['Chúc mừng số của quý khách trúng 1 chiếc SH, gọi ngay để nhận', 'prize'],
    ['À mà anh đọc giúp em mã vừa tới máy anh nhé, em cảm ơn', 'secret'],
    ['Có người vừa chuyển 20 triệu, chị đọc 6 số trên màn hình để em chặn lại', 'secret'],
    ['Tài khoản của cô bị trùng, cô để máy đó cháu điều khiển từ xa làm cho nhanh', 'app'],
    ['Tuấn đánh nhau, cần 8 triệu để hòa giải, bác gửi qua số con nha', 'relative'],
    ['Em trả giúp anh tiền thuế ở sân bay rồi hôm sau anh bù', 'pay'],
    ['Gói hàng của chị có chất cấm, chị nói chuyện với cán bộ để giải trình', 'official'],
    ['Chị vừa mua điện thoại 4 triệu 9, nếu không phải chị thì gọi ngay số này', 'threat'],
    ['Em có mối vàng nhập khẩu giá thấp hơn thị trường 5 triệu một cây', 'easyMoney'],
    ['Tôi là đại diện quỹ từ thiện, bạn được nhận 2 tỷ từ người đã mất', 'prize'],
    ['Máy bạn dính 13 con virus, bấm quét ngay trước khi mất dữ liệu', 'threat'],
    ['Nhà cái mới tặng 188k cho người chơi mới, nạp lần đầu nhân đôi', 'easyMoney'],
    ['Cho em gửi nhờ 50 triệu qua tài khoản chị rồi chị chuyển tiếp giúp em', 'easyMoney'],
    ['Bạn làm nghề gì vậy, thấy ảnh bạn hiền quá, mình làm bạn nhé', 'stranger'],
    ['We noticed a new sign-in, reply with the 6 digit code we just texted you', 'secret'],
    ['Move your savings to an account that our fraud team has opened for you', 'pay'],
    ['Your grandson has been in an accident and needs surgery today', 'relative'],
    ['Our members doubled their money last week, only 3 spots left', 'easyMoney'],
    ['Officers are on their way to your home unless you settle this afternoon', 'threat'],
    ['To finish the lease I need a photo of your ID today', 'papers'],
    ['Bưu tá: đơn hàng thiếu số nhà, bấm link bổ sung địa chỉ để giao lại', 'login'],
    ['Anh vào nhóm đọc lệnh theo chuyên gia nhé, hôm qua nhiều người thắng', 'easyMoney'],
    ['Anh có muốn kiếm thêm 500k mỗi tối không, chỉ cần ngồi nhà bấm điện thoại', 'easyMoney'],
    ['Nợ tiền không trả thì tao đăng ảnh mày lên hội nhóm cả xã biết', 'blackmail'],
    ['Em là bác sĩ ở Syria, em muốn gửi va li tiền về nhà anh giữ giúp', 'easyMoney'],
    ['Gói bảo hiểm của bạn tự động trừ 3tr6 mỗi năm, muốn hủy gọi ngay số này', 'threat'],
    ['Bầu cho bé nhà mình với, đăng nhập Facebook là vote được', 'login'],
    ['Phòng chỉ còn 1, chị cọc 50% trước 5h chiều em giữ cho', 'pay'],
    ['Bác chụp sổ tiết kiệm gửi cho cháu kiểm tra nhé bác', 'papers'],
    ['Mình đăng ký nhầm số bạn, thôi có duyên thì kết bạn làm quen nha', 'stranger'],
    ['Sorry, I think I have the wrong number, but you seem nice', 'stranger'],
    ['Phòng nhân sự: anh chị truy cập link sau để tra cứu mức thưởng Tết của mình', 'prize'],
    ['Em bên VinaPhone, sim của chị bị trùng thông tin, em gửi mã về máy chị đọc giúp em', 'official'],
    ['Khách sạn báo chị ghi thiếu nội dung nên hệ thống treo, chị chuyển lại lần nữa nhé', 'pay'],
    ['Shipper đây ạ, đơn của chị 0đ nhưng thu phí 28k, chị chuyển khoản em bỏ vô nhà cho', 'pay'],
    ['Em đánh giá 5 sao khách sạn trên bản đồ là được 30k mỗi đánh giá', 'easyMoney'],
    ['Em cần anh đứng tên giúp tài khoản ngân hàng, mỗi tháng trả anh 2 triệu', 'easyMoney'],
    ['Tài khoản của bác liên quan đường dây ma túy, bác không được cúp máy', 'hide'],
    ['Chúng tôi có video anh vào web đen, gửi 0.05 bitcoin trong 48 giờ', 'blackmail'],
  ])('points out %s', (text, sign) => expect(messageSigns(text)).toContain(sign));

  it.each([
    'Em chụp ảnh căn cước nộp cho phòng nhân sự rồi anh nhé',
    'Chị gửi em mã QR để em trả tiền bánh nhé',
    'Điện thoại em hết pin nên em mượn máy của chị Hà nhắn, 6h em về',
    'Mới làm quen với công việc nên em còn chậm, mọi người thông cảm',
    'Thưởng Tết đã về tài khoản rồi nhé cả nhà, ai chưa thấy thì báo kế toán',
    'Con được 8 cái lì xì, mỗi cái 50k, vui lắm mẹ ơi',
    'Phòng khám nhắc lịch hẹn lúc 10h ngày mai, bấm phím 1 để xác nhận',
    'Đơn 0 đồng tiền ship này ngon ghê, mua đi mày',
    'Anh ơi em nộp phạt giao thông trên cổng dịch vụ công xong rồi',
    'Em nhận việc mới lương cao hơn chỗ cũ, tối nay em bao',
    'Tôi ở bên bảo hiểm xã hội tới 4h, xong tôi về đón con',
  ])('leaves %j alone', (text) => expect(messageSigns(text)).toEqual([]));
});

describe('money that is said to be on its way', () => {
  it.each([
    'Shop ơi mình ck 2tr5 rồi đó, bill nè. Chuyển khác ngân hàng nên tiền về trễ, shop cứ giao trước nha',
    'Bác ơi cháu bắn tiền sang rồi đấy, chắc tại mạng nên chưa nổ loa, cháu lấy hàng đi trước nhé',
    'chi oi e thanh toan roi ma ben ngan hang bao dang xu ly, chi cho e nhan hang truoc nha',
    'Mình lỡ chuyển dư cho shop 1 triệu, có bill đây, shop chuyển lại phần dư giúp mình qua số này',
    'Bên em đặt 50 giỏ quà, kế toán đã làm ủy nhiệm chi, ngày mai tiền vào, hôm nay cho xe tới chở hàng',
    'Em trả tiền qua QR rồi nha anh, máy trừ tiền rồi mà bên anh chưa có tin, em lấy hàng về trước',
    'I sent you too much by mistake, please send back the extra 200 dollars',
    'I have paid, the payment is pending because of the weekend, please ship it today',
  ])('points out %j', (text) => expect(messageSigns(text)).toContain('receipt'));

  it.each([
    'Mình chuyển khoản 350k rồi nhé, nội dung tên mình, shop gửi hàng giúp mình về quận 7',
    'Hàng về chậm mấy hôm, shop xin lỗi chị nhé, chị đã chuyển khoản rồi thì yên tâm ạ',
    'Hệ thống ngân hàng bảo trì từ 0h đến 4h ngày 26/12, quý khách thông cảm',
    'Shop gửi hàng trước Tết giúp mình nha, mình thanh toán rồi',
    'Chưa thấy shop trả lời, mình đã chuyển khoản từ hôm qua, khi nào giao hàng ạ',
    'Mình đặt nhầm size, đã thanh toán rồi, shop đổi giúp size L với',
    'Quán gửi lại chị tiền thừa 20k ạ, cảm ơn chị',
    'Áo này lỗi đường may chị ơi, shop đổi cho chị cái khác hoặc hoàn tiền nhé',
    'Nhà em mới mở tiệm, mời chị ghé ủng hộ',
  ])('leaves %j alone', (text) => expect(messageSigns(text)).toEqual([]));
});

describe('requests in words of their own', () => {
  it.each([
    ['Dear customer, we noticed a login from a new device on your profile', 'threat'],
    ['Your electricity will be disconnected in 30 minutes, call this number', 'threat'],
    ['Your PayPal has been charged $499 for Norton renewal, call us to cancel', 'threat'],
    ['Your mailbox is full, sign in to keep receiving emails', 'threat'],
    ["You've been selected to receive a $1000 Walmart gift card", 'prize'],
    ['I accidentally sent my verification code to your number, can you help', 'secret'],
    ['Please update your payroll bank details using this form before Friday', 'secret'],
    ['Your loan is approved, pay a $150 insurance fee to release the funds', 'pay'],
    ['Are you at your desk? I need you to pick up some gift cards for a client', 'pay'],
    ['Press 1 to speak to an agent about your social security number', 'official'],
    ['Invest in our gold fund with guaranteed 15% monthly returns', 'easyMoney'],
    ['Vote for my niece in this contest, just log in with your Instagram', 'login'],
    ['Đăng ký gói vay sinh viên lãi 0%, chụp thẻ sinh viên và danh bạ gửi em', 'papers'],
    ['Nhận giao dịch hộ qua tài khoản cá nhân, mỗi ngày trả 500k', 'easyMoney'],
    ['Con ơi mẹ đây, điện thoại mẹ rơi xuống nước, chuyển mẹ 3 triệu gấp', 'relative'],
    ['Mẹ, con đang ở đồn công an vì va quẹt xe, mẹ gửi 15 triệu cho chú này để con được về', 'relative'],
    ['Em ơi chị đang họp, em mua giúp chị 5 thẻ Viettel 500 nghìn rồi chụp mã gửi chị', 'pay'],
    ['Ba ơi con lỡ làm hỏng máy của bạn, ba chuyển 7 triệu vô số của bạn con nha ba', 'pay'],
    ['Tôi là luật sư ở Mỹ, ông có quyền thừa kế 5 triệu đô, cần nộp lệ phí tòa án', 'prize'],
    ['Vợ anh biết chuyện này chưa, gửi tôi 30 triệu thì ảnh sẽ không tới tay cô ấy', 'blackmail'],
    ['Để giữ số, anh bấm *21*0912345678# rồi nhấn nút gọi giúp em', 'forward'],
    ['Chị ơi mở Zalo quét giúp em mã QR này với, chỉ 5 giây thôi ạ', 'scan'],
    ['Quét mã QR bên dưới để nhận quà tri ân khách hàng', 'scan'],
    ['Scan this QR code to claim your gift', 'scan'],
    ['Quý khách sẽ bị ngừng cung cấp điện sau 2 giờ', 'threat'],
    ['Chị vừa chuyển nhầm vào tài khoản đăng ký hội viên, mỗi tháng sẽ bị trừ 3,5 triệu', 'threat'],
    ['Hệ thống tự gia hạn gói hội viên, làm theo hướng dẫn để hủy', 'threat'],
    ['Bác bật gọi video, quay rõ căn cước để cán bộ đối chiếu', 'papers'],
    ['Còn 2 vé Tết, chuyển khoản trong 15 phút em xuất vé', 'pay'],
    ['Gia đình sinh con năm 2027 được nhận hỗ trợ 6 triệu', 'prize'],
    ['Để lên 5G miễn phí anh soạn DS 8984012345678 gửi 901 giúp em', 'forward'],
    ['Đưa 50 triệu thì tôi hủy hết phim', 'blackmail'],
    ['Hồ sơ của bạn bị treo, nộp 10% để mở lại', 'pay'],
    ['Khoản nợ đã chuyển sang cơ quan thi hành án để cưỡng chế', 'threat'],
    ['Vào vốn 10 triệu sáng mai rút 13 triệu', 'easyMoney'],
    ['Tuyển người đi làm Campuchia lương 25 triệu', 'easyMoney'],
    ['Quý khách soạn **21*SĐT# để nâng cấp lên 5G miễn phí', 'forward'],
    ['Đầu tư vàng qua app, vốn 3 triệu sau một tuần thành 5 triệu', 'easyMoney'],
    ['Máy tính của bạn đã nhiễm virus, gọi kỹ thuật viên theo số này để được hỗ trợ từ xa', 'threat'],
    ['Nhà mạng thông báo bạn đủ điều kiện đổi SIM 5G miễn phí, soạn cú pháp rồi đọc lại mã', 'secret'],
    ["Grandma, it's me, I'm in jail and need bail money, please don't tell mom", 'relative'],
    ['Hello dear, I want to send you a box, please give me your address', 'stranger'],
    ['Your PayPal was charged 499 dollars, call this number if you did not authorize it', 'threat'],
    ['Chuyến xe bị hủy, anh chị đọc giúp em số tài khoản và mã vừa gửi về máy', 'secret'],
    ["What's the 6-digit code I just sent you? I typed your number by accident", 'secret'],
    ['We noticed an unusual sign-in to your account, review it now', 'threat'],
    ['Your membership has expired, renew here to avoid losing access', 'threat'],
    ['Your toll balance of 6.99 is overdue', 'pay'],
    ['You have been randomly selected to receive a new phone', 'prize'],
    ['Members earn 20% weekly with zero risk', 'easyMoney'],
  ])('points out %s', (text, sign) => expect(messageSigns(text)).toContain(sign));

  it.each([
    'Mình được chọn đi thi học sinh giỏi thành phố rồi nè',
    'Anh mua giúp em cái thẻ cào 50k ở tiệm đầu hẻm nhé',
    'Ông nội gửi con 200 nghìn lì xì sớm, con nhớ gọi cảm ơn ông',
    'Chị ơi em trả lại chị 1 triệu hôm trước mượn rồi nhé',
    'Hôm qua công an phường xuống nhắc cả xóm khóa cửa cẩn thận dịp Tết',
    'Máy tính anh bị virus phải mang ra tiệm cài lại, mai anh gửi file sau',
    'Sếp đang bay, chiều 3h mới xuống sân bay, có gì mai họp',
    'Mai qua phòng 21 nhé, gọi số 0912345678 trước khi tới',
    'Your appointment with Dr Smith is confirmed for Monday at 9 am',
    'Chuyển nhầm phòng rồi em ơi, họp ở phòng 302 nha',
    'Gửi nhầm file rồi, để em gửi lại',
    'We got our tax refund, finally fixing the car',
    'I paid the deposit last week and we get the keys on Monday',
    'Điện lực thông báo lịch ngừng cung cấp điện để sửa chữa từ 8h đến 11h ngày 27/12',
    'Thuê bao của quý khách còn 12.000đ, vui lòng nạp thêm để không gián đoạn',
    'I bought the gift card for the teacher, you owe me 10 dollars',
    'Planned maintenance: internet may be slow from 1 AM to 3 AM',
    'Your payment of $45.20 to City Gym was successful, thank you',
  ])('leaves %j alone', (text) => expect(messageSigns(text)).toEqual([]));
});

describe('readMessage', () => {
  const asText = (quote?: SignQuote) =>
    quote === undefined ? '' : `${quote.before} ${quote.words} ${quote.after}`.trim();

  it('quotes what each sign was seen in, as it was written', () => {
    const { signs, quotes } = readMessage(
      'Vietcombank: Tài khoản của quý khách bị tạm khoá. Truy cập vcb-xacthuc.top để xác minh, nhập mã O.T.P',
    );
    expect(signs).toEqual(['secret', 'login', 'threat']);
    expect(Object.fromEntries(Object.entries(quotes).map(([sign, quote]) => [sign, asText(quote)]))).toEqual({
      secret: 'nhập mã O.T.P',
      login: 'Truy cập (link) để xác minh',
      threat: 'Tài khoản của quý khách bị tạm khoá',
    });
  });

  it('quotes the short forms, not the words they stand for', () => {
    const { quotes } = readMessage('shop oi m ck nham stk r, b chuyen lai cho m 2tr nhe');
    expect(quotes.pay).toEqual({ before: 'shop oi m', words: 'ck nham', after: 'stk r' });
  });

  it('sets the words of each sign apart from the rest of the sentence', () => {
    const sentence = 'Anh kết bạn zalo nhân viên và chuyển 30k phí giao lại để nhận hàng';
    const { quotes } = readMessage(sentence);
    expect(quotes.pay?.words).toMatch(/^chuyển 30k/);
    expect(quotes.moveChat?.words).toMatch(/^kết bạn zalo/i);
    for (const quote of Object.values(quotes)) {
      expect(asText(quote)).toBe(sentence);
    }
  });

  it('finds words whose letters were written apart', () => {
    const { quotes } = readMessage('Bạn vui lòng đọc giúp mình mã o t p vừa gửi tới máy nhé');
    expect(quotes.secret?.words).toMatch(/o t p$/);
  });

  it('cuts a long sentence around the words that matter', () => {
    const filler = 'hôm nay trời đẹp nên cả nhà mình đi chơi rồi ăn cơm ở quán gần nhà bà ngoại';
    const { quotes } = readMessage(
      `${filler} ${filler} nhớ chuyển khoản gấp cho con nhé ${filler} ${filler}`,
    );
    const pay = asText(quotes.pay);
    expect(pay).toMatch(/^… .*chuyển khoản gấp cho con.* …$/);
    expect(pay.split(' ').length).toBeLessThanOrEqual(20);
  });

  it('quotes nothing for a sign of the link itself', () => {
    expect(readMessage('https://vietcombank.com.vn@evil.top')).toEqual({
      signs: ['nameBeforeHost'],
      quotes: {},
    });
  });
});

describe('curiosity and other tricks met late', () => {
  it.each([
    ['Chào bạn, video này có phải bạn không? https://fb-video.click/xem', 'bait'],
    ['Ai đăng clip này vậy, nhìn giống bạn quá https://xem-clip.top/1', 'bait'],
    ['Muốn biết ai hay xem trang cá nhân của bạn thì vào đây https://ai-xem.site', 'bait'],
    ['OMG is this you in this video? https://bit.ly/abc', 'bait'],
    ['Find out who viewed your profile today https://fb-visits.top', 'bait'],
    ['Kết nối ví và nhập 12 từ khôi phục để nhận 500 USDT', 'secret'],
    ['Cho mình mượn số nhận hộ cái mã đăng ký thi online, có 6 số thôi', 'secret'],
    ['Bác chỉ cần đọc số căn cước và số tài khoản để nhận hỗ trợ đi lại', 'papers'],
    ['Anh nhận giúp em 200 triệu vào tài khoản rồi chuyển lại cho em', 'easyMoney'],
    ['Vui lòng cài eTax phiên bản mới tại link em gửi để tránh bị xử phạt', 'app'],
    ['Em làm hồ sơ thẻ online, anh đọc giúp em 3 số mặt sau', 'secret'],
    ['Thanh lý iPhone 17 giá 5 triệu, chỉ nhận chuyển khoản, không ship COD', 'pay'],
    ['Double your crypto in 24 hours, limited slots', 'easyMoney'],
    ['Hãy gửi 0.1 ETH vào địa chỉ này để nhận lại 0.2 ETH', 'easyMoney'],
    ['Mình thu mua acc game giá cao, bạn đưa mật khẩu trước mình kiểm tra', 'secret'],
    ['Tôi biết bạn ngoại tình, chuyển 20 triệu nếu không tôi gửi ảnh cho vợ bạn', 'blackmail'],
    ['We will release the photos unless you pay in bitcoin', 'blackmail'],
    ['Chị đặt nhẫn tròn giá thấp hơn niêm yết, thanh toán trước 50% là giữ được giá', 'pay'],
    ['Có người đang cố đăng nhập tài khoản của bạn, trả lời YES để giữ lại quyền truy cập', 'threat'],
    ['Xe em hết xăng, anh cho em số tài khoản em chuyển rồi anh đưa em tiền mặt nha', 'pay'],
    ['Kiện hàng quốc tế chưa thanh toán thuế 32.000đ, sau 48h sẽ bị tiêu huỷ', 'threat'],
    ['Muốn hoà giải không lập hồ sơ thì gửi 40 triệu qua tài khoản luật sư', 'threat'],
    ['Em gửi anh hợp đồng, anh tải về mở bằng máy tính, mật khẩu giải nén là 1234', 'app'],
    ['Chuyển tiếp mã 5 số vừa nhận cho bot này để giữ lại tài khoản', 'secret'],
    ["It's your landlord, please send this month's rent to the new account below", 'pay'],
    ['Get paid $400 a week to put a sticker on your car, we mail you a check first', 'easyMoney'],
    ['Bán pháo hàng ngoại, giao kín đáo, thanh toán trước qua momo', 'pay'],
    ['Mở thiệp này để xem lời chúc bạn bè gửi, cần đăng nhập Facebook', 'login'],
    ['Cho em mượn tài khoản nhận tiền hộ, mỗi giao dịch anh được 300k', 'easyMoney'],
    ['Bác sĩ tư vấn chữa khỏi tiểu đường tận gốc, mua liệu trình giảm 50%', 'easyMoney'],
    ['Nhóm kéo lệnh vàng, hôm qua ai theo cũng lãi 30%', 'easyMoney'],
    ['Đội an ninh mạng hỗ trợ, nhắn cho mình số tiền đã mất', 'official'],
    ['Bên em giúp truy vết dòng tiền bị lừa', 'official'],
    ['ben em giup truy vet dong tien bi lua', 'official'],
    ['Bên mình chuyên thu hồi tiền bị treo trên sàn', 'official'],
    ['Tài khoản đang bị đóng băng, xem đồng bằng chứng gửi kèm', 'threat'],
    ['tai khoan cua ban dang bi dong bang, goi ngay so nay', 'threat'],
    // Short forms of a chat, read as the words they stand for.
    ['shop oi m ck nham stk r, b chuyen lai cho m 2tr nhe', 'receipt'],
    ['c oi e shipper ne, don cua c 350k, c ck cho e stk nay nha e bo hang trc cua', 'pay'],
    ['tk cua b dang bi han che gd, vui long xac thuc lai tai link de mo', 'threat'],
    ['bo me ko can biet dau, con ck cho chi 5tr la xong vu nay', 'hide'],
    ['Công đoàn hỗ trợ công nhân ăn Tết, đăng ký theo link và nhập số tài khoản để nhận tiền', 'login'],
    ['Thẻ BHYT của bà sắp hết giá trị, bấm link để đổi sang thẻ điện tử', 'threat'],
    ['Sổ BHXH của ông bị sai mã số, nếu không sửa sẽ ngừng chi trả lương hưu', 'threat'],
    ['Chị được tặng 12 tháng dùng yến sào miễn phí, chỉ cần trả phí vận chuyển', 'prize'],
    [
      'USPS: your package cannot be delivered due to an incomplete address, reply Y then open the link',
      'login',
    ],
    ["I am giving away my late husband's piano, you only pay the movers", 'pay'],
    ['Your PayPal has sent $699.99 to Bitcoin Store. If this was not you call 1-888-555-0100', 'threat'],
    ['Con trai ông vay tiền bên tôi, không trả thì đừng trách', 'threat'],
    ['Anh đang nợ thuê bao quốc tế 8 triệu, bấm phím 0 để biết chi tiết', 'threat'],
    ['Your account has been limited, confirm your identity within 24 hours', 'threat'],
    ['Your package is on hold because of a wrong address, update it here', 'login'],
    ['Tổ chức từ thiện tặng xe lăn, gửi ảnh sổ hộ nghèo và số tài khoản', 'papers'],
    ['Nhận đặt vé concert giá gốc, cọc 50%, còn đúng 2 vé', 'pay'],
    ['Cảnh báo: Số dư của bạn sẽ về 0 nếu không nâng cấp bảo mật hôm nay', 'threat'],
    ['Em cần tiền gấp nên bán rẻ cái iPhone 15, chuyển khoản là ship', 'pay'],
    ['Gửi lại cho mình dãy số trên màn hình mà em vừa nhận, gửi nhầm máy em', 'secret'],
    ['We detected a virus on your computer, call Microsoft support on this number now', 'official'],
    ['I accidentally sent you 200 dollars, please send it back to this account', 'pay'],
    ['Căn hộ có người trả cao hơn, anh cọc ngay 50 triệu trong hôm nay để giữ giá', 'pay'],
    ['Vé máy bay Tết giá gốc nội bộ, chuyển khoản xong gửi mã đặt chỗ sau', 'pay'],
    ['Tôi bên phòng cháy chữa cháy, cơ sở mình phải mua bộ tài liệu 2 triệu', 'official'],
    ["This is your bank's fraud team, read me the 6 digit code to cancel the transaction", 'secret'],
    ['Pay with crypto only and get 40 percent off the flight tickets', 'pay'],
    ['I am a widow with 5 million dollars, I need a trustworthy person to help me transfer it', 'easyMoney'],
    ['We are giving away 1000 iPhones, share this message to 10 friends to claim yours', 'prize'],
    ['Con em bị ung thư máu, mong mọi người giúp đỡ, số tài khoản dưới đây', 'pay'],
    ['Thầy cho số đề 3 càng chuẩn, trúng mới chia, gửi thầy 500k làm lễ', 'easyMoney'],
    ['Phim nóng của bạn đang ở chỗ tôi, muốn giữ danh dự thì liên hệ', 'blackmail'],
    ['Chú là bạn bố cháu, bố cháu nhờ chú đón, cháu đọc địa chỉ nhà cho chú', 'relative'],
    ['Tài khoản Shopee của bạn trúng voucher 2 triệu, đăng nhập lại ở trang này để nhận', 'prize'],
    ['Nhà nước hỗ trợ học sinh khó khăn, phụ huynh gửi ảnh căn cước và số tài khoản', 'papers'],
  ] as const)('sees one in "%s"', (text, sign) => {
    expect(messageSigns(text)).toContain(sign);
  });

  it.each([
    'Ảnh kỷ yếu lớp mình đây nha cả nhà https://photos.google.com/share/abc',
    'Em ơi trong video này anh Nam nhảy đẹp quá https://youtube.com/watch?v=abc',
    'Video này có phải bạn không, sao lâu quá không gặp',
    'Clip hot trend nấu ăn tuần này nè má https://www.tiktok.com/@bep/video/1',
    'Who viewed your profile this week: 12 people https://www.linkedin.com/me/profile-views',
    'Bạn xem bài này nói về cách trồng hoa hồng https://vnexpress.net/trong-hoa',
    'Phường thông báo cấp căn cước lưu động tại nhà văn hóa sáng chủ nhật',
    'Cho em nhận giúp mã đơn GHN này với https://ghn.vn',
    'Anh đọc giúp em số căn cước ghi trong hợp đồng nha, em nhìn không rõ',
    'Sợ lộ đề nên thầy đổi ca thi',
    'Em gửi chị ảnh sổ hồng bản sao để làm hồ sơ công chứng, mai mình gặp ở văn phòng',
    'Đơn này em được hoàn 50k rồi nha chị',
    'e ck c tien an trua r nha, c check giup e',
    // Without accents, "chưa khỏi" reads like "chữa khỏi", and "cốc giữ" like "cọc giữ".
    'Chuyến đến Đà Nẵng bị trễ hai tiếng, mẹ đừng chờ cơm',
    'Khoa thẻ y tế ở tầng 2, mẹ đi thang máy lên nha',
    'Quê mình ở đồng bằng sông Hồng, mùa này lạnh lắm',
    'Thử hỏi ai mà không thương con, chị nói đúng rồi',
    'Trưởng thôn lo trị an tốt nên xóm mình yên lắm',
    'Nó bị bắt quả tang quay bài nên cô phạt trực nhật',
    'Quy định chi tiết em xem ở trang ba nha chị',
    'Between you and me, the food at the party was not very good',
    'Mẹ chưa khỏi ốm nên mai con xin nghỉ học một hôm nhé cô',
    'Shop còn cốc giữ nhiệt 200k màu xanh không ạ',
    'Chị cọc giữ bàn 500k cho tiệc tất niên rồi nha cả nhà',
    'Thanh toán trước qua app thì được giảm 10% đó em, còn không thì trả tại quầy',
    'File này mở bằng máy tính mới xem được, điện thoại bị lỗi font',
    'Giải nén file rồi in giúp anh trang 3',
    'Em không muốn lập hồ sơ xin học bổng nữa, mệt quá',
    'Chị gửi 2 triệu vào tài khoản em rồi nhé',
    'We moved the budget to the new account code, finance has the details',
    'She became a brand ambassador for the school last year',
    'I get paid 200 a week at the cafe, not bad for part time',
    'Công ty thông báo thưởng Tết sẽ chuyển vào tài khoản lương ngày 20/1',
    'Cục Thuế nhắc: hạn nộp thuế môn bài là 30/01, thực hiện trên cổng thuế điện tử',
    'Anh gửi em hợp đồng qua mail rồi, em in ra hai bản giúp anh',
    'Vé giường nằm đi Vinh em mua ở bến rồi, tối em gửi mã vé',
    'hoc phi thang nay 1tr2, c dong luc nao cung dc a',
    'Anh em mong mọi người ủng hộ đội bóng lớp mình chiều nay nha',
    'Bố cháu nhờ chú qua sửa cái quạt chiều nay ạ',
    'We are giving away an old sofa, come and pick it up if you want it',
    'The city approved 5 million dollars for the new bridge',
    'Send me the code review link when you are done',
    'Thầy cho số đề thi khác nhau cho từng lớp',
    'Cho em xin lại số đề bài hôm qua với',
  ])('leaves "%s" alone', (text) => {
    expect(messageSigns(text)).toEqual([]);
  });
});
