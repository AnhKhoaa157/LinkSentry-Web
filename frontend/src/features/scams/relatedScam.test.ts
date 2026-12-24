import { describe, expect, it } from 'vitest';

import { RELATED_BY_TOPIC, RELATED_BY_WORDS, RELATED_SCAM, relatedScams } from '@/features/scams/relatedScam';
import { SCAM_TYPES } from '@/features/scams/scamTypes';
import { readMessage } from '@/features/scanner/messageSigns';

const storiesOf = (message: string) => {
  const { signs, quotes } = readMessage(message);
  return relatedScams(signs, quotes, message);
};

describe('RELATED_SCAM', () => {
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
    ['Your son has been in a car crash, the hospital needs payment before surgery', { pay: 'hospital' }],
  ])('goes by what the message is about when no sign tells, in "%s"', (message, stories) => {
    expect(storiesOf(message)).toEqual(stories);
  });

  it.each([
    'Trường báo học phí kỳ 2 chuyển sang tài khoản mới, phụ huynh chuyển trước thứ 6',
    'Tối nay ăn cơm chưa em',
  ])('names no story for "%s"', (message) => {
    expect(storiesOf(message)).toEqual({});
  });
});
