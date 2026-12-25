import { describe, expect, it } from 'vitest';

import { RELATED_BY_TOPIC, RELATED_BY_WORDS, RELATED_SCAM, relatedScams } from '@/features/scams/relatedScam';
import { SCAM_TYPES } from '@/features/scams/scamTypes';
import { readMessage } from '@/features/scanner/messageSigns';

const storiesOf = (message: string) => {
  const { signs, quotes } = readMessage(message);
  return relatedScams(signs, quotes, message);
};

describe('RELATED_SCAM', () => {
  it('does not call the staff of a company the police', () => {
    const samsung = storiesOf(
      'Em là nhân viên Samsung, máy của chị nằm trong lô lỗi pin, chuyển 500k giữ suất',
    );
    expect(samsung.official).toBeUndefined();
    const virus = storiesOf(
      'We detected a virus on your computer, call Microsoft support on this number now',
    );
    expect(virus.official).toBe('malware');
  });

  it('only names stories that the scams page has', () => {
    const ids = SCAM_TYPES.map((scam) => scam.id);
    const named = [
      ...Object.values(RELATED_SCAM),
      ...RELATED_BY_WORDS.map(([, , story]) => story),
      ...RELATED_BY_TOPIC.map(([story]) => story),
    ];
    for (const id of named) {
      expect(ids).toContain(id);
    }
  });

  it.each([
    ['Cháu là cán bộ điện lực, nhà mình đang nợ cước', 'utility'],
    ['Em là nhân viên ngân hàng Techcombank gọi hỗ trợ anh chị', 'bank'],
    ['Em gọi từ bên nhà mạng Viettel, sim của mình sắp bị khóa', 'sim'],
    ['Sim của anh sẽ bị khóa 2 chiều sau 2 tiếng do chưa chuẩn hóa, bấm phím 1 gặp nhân viên', 'sim'],
    ['Tôi là cán bộ điều tra, anh đến trụ sở công an làm việc', 'police'],
    ['Tôi là cán bộ công an phường, anh ra ngân hàng rút hết tiền', 'police'],
  ])('leads from "%s" to the story of that office', (message, story) => {
    expect(storiesOf(message).official).toBe(story);
  });

  it.each([
    ['Nợ tiền không trả thì tao đăng ảnh mày lên facebook cho cả xã biết', 'debt'],
    ['Tôi có clip nhạy cảm của bạn, chuyển 10 triệu không thì tôi gửi cho bạn bè', 'sextortion'],
  ])('tells a threat over a debt from one over a video in "%s"', (message, story) => {
    expect(storiesOf(message).blackmail).toBe(story);
  });

  it.each([
    ['Còn 5 vé tàu Tết Sài Gòn - Vinh giảm 50%, chuyển khoản giữ chỗ ngay kẻo hết', { pay: 'ticket' }],
    ['Petrolimex tuyển cộng tác viên làm tại nhà, ngày 500k, nạp trước 300k', { easyMoney: 'job' }],
    ['Vingroup mở quỹ đầu tư lãi 5% mỗi ngày, góp từ 2 triệu, rút bất cứ lúc nào', { easyMoney: 'invest' }],
    ['Hồ sơ vay của anh đã duyệt, anh nộp 10 phần trăm để bên em sửa', { pay: 'loan' }],
    ['Anh ơi em kẹt tiền quá, cho em mượn 3 triệu, chiều em gửi lại liền', { pay: 'relative' }],
    ['Trường báo học phí kỳ 2 chuyển sang tài khoản mới, phụ huynh chuyển trước thứ 6', { pay: 'boss' }],
    ['Sếp đang họp, em mua giúp anh 5 thẻ Viettel 500 nghìn rồi chụp mã gửi anh', { pay: 'boss' }],
    ['Nhà trọ còn 1 phòng duy nhất, gửi cọc 1 triệu là giữ', { pay: 'rent' }],
    [
      'Bưu phẩm quốc tế của bạn chưa nộp thuế nhập khẩu 58.000đ, thanh toán để tránh bị trả về',
      { pay: 'delivery' },
    ],
    ['Đổi tiền mới lì xì Tết phí 3%, chuyển trước nhận tiền tại nhà', { pay: 'cash' }],
    ['Quỹ từ thiện bé An mổ tim cần gấp 80 triệu, mọi người ủng hộ về số tài khoản này', { pay: 'charity' }],
    ['Anh gọi video mà mạng yếu quá, em chuyển trước cho anh 20 triệu nhé', { pay: 'relative' }],
    ['Anh kết bạn Zalo với số này để cán bộ đối chiếu căn cước nhé', { moveChat: 'police' }],
    ['Chị đặt 200 suất cơm cho đơn vị bộ đội, tiện em mua giúp chị 50 thùng lương khô', { pay: 'order' }],
    ['Zalo của bạn sẽ bị khóa sau 24h, đăng nhập vào trang sau để xác minh', { threat: 'page' }],
    ['Hóa đơn tiền nước hoàn lại 320.000đ, nhập số thẻ để nhận tiền', { secret: 'utility' }],
    ['I sold my car and will send a courier, just pay his fee and I will pay you back', { pay: 'buyer' }],
    ['I love you and want to visit but I need money for my visa', { pay: 'romance' }],
    ['Thẻ BHYT sắp hết hạn, bác đọc số thẻ và ngày sinh để em gia hạn', { secret: 'benefit' }],
    ['Xe máy cần bán gấp 5 triệu, chuyển trước 1 triệu em gửi xe', { pay: 'shop' }],
    ['Nhà xe hủy chuyến, anh chị đọc mã OTP để em hoàn vé', { secret: 'ticket' }],
    ['Your Netflix membership has expired, renew here to avoid losing access', { threat: 'page' }],
    [
      'Tôi nhặt được giấy tờ của anh, chuyển tôi 500 nghìn tiền công rồi tôi gửi bưu điện trả',
      { pay: 'lost' },
    ],
    ['Tuyển lao động đi Úc hái nho, nộp hồ sơ 5 triệu', { pay: 'abroad' }],
    ['Có lô đất ngộp bán gấp nửa giá, đặt chỗ 50 triệu giữ lô nay', { pay: 'land' }],
    ['Thầy cúng giải hạn cho, chị chuyển khoản 5 triệu tiền lễ trước', { pay: 'fortune' }],
    [
      'Bác ơi con trai bác bị tai nạn đang cấp cứu ở Chợ Rẫy, cần đóng viện phí 30 triệu gấp để mổ',
      { relative: 'hospital' },
    ],
    [
      'Em tên Vy, mình quen nhau ở Tinder, hải quan giữ quà, anh đóng giúp em phí thông quan',
      { pay: 'romance' },
    ],
    ['Em còn 4 vé giường nằm đi Vinh, chuyển đủ tiền em gửi mã vé', { pay: 'ticket' }],
    ['Pháo hoa Công an chính hãng, chuyển khoản trước giao tận nhà', { pay: 'fireworks' }],
    ['Bác sĩ tư vấn chữa khỏi tiểu đường tận gốc, mua liệu trình 3 tháng', { easyMoney: 'medicine' }],
    ['Cho em mượn tài khoản nhận tiền hộ, mỗi giao dịch anh được 300k', { easyMoney: 'account' }],
    ['vay 50tr ko can the chap, duyet trong 5p, phi ho so 300k', { pay: 'loan' }],
    ['Your son has been in a car crash, the hospital needs payment before surgery', { pay: 'hospital' }],
  ])('goes by what the message is about when no sign tells, in "%s"', (message, stories) => {
    expect(storiesOf(message)).toEqual(stories);
  });

  it.each(['Tối nay ăn cơm chưa em', 'Tối nay xem phim không, mình đặt vé'])(
    'names no story for "%s"',
    (message) => {
      expect(storiesOf(message)).toEqual({});
    },
  );
});
