import { describe, expect, it } from 'vitest';

import { RELATED_BY_WORDS, RELATED_SCAM, relatedScam } from '@/features/scams/relatedScam';
import { SCAM_TYPES } from '@/features/scams/scamTypes';
import { readMessage } from '@/features/scanner/messageSigns';

describe('RELATED_SCAM', () => {
  it('only names stories that the scams page has', () => {
    const ids = SCAM_TYPES.map((scam) => scam.id);
    for (const id of [...Object.values(RELATED_SCAM), ...RELATED_BY_WORDS.map(([, , story]) => story)]) {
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
    expect(relatedScam('official', readMessage(message).quotes.official)).toBe(story);
  });

  it.each([
    ['Nợ tiền không trả thì tao đăng ảnh mày lên facebook cho cả xã biết', 'debt'],
    ['Tôi có clip nhạy cảm của bạn, chuyển 10 triệu không thì tôi gửi cho bạn bè', 'sextortion'],
  ])('tells a threat over a debt from one over a video in "%s"', (message, story) => {
    expect(relatedScam('blackmail', readMessage(message).quotes.blackmail)).toBe(story);
  });
});
