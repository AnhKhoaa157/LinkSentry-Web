import { describe, expect, it } from 'vitest';

import { findScams } from '@/features/scams/findScams';
import { SCAM_TYPES } from '@/features/scams/scamTypes';

const ids = (query: string) => findScams(query, 'vi').map(({ id }) => id);

describe('findScams', () => {
  it('finds a scam with or without accents and capitals', () => {
    expect(ids('Bình Chọn')).toContain('vote');
    expect(ids('binh chon')).toEqual(ids('bình chọn'));
  });

  it('needs every word typed, and takes the start of a word', () => {
    expect(ids('shipp')).toContain('delivery');
    expect(ids('shipper zzz yyy')).toEqual([]);
  });

  it('gives the closest ones when no scam has every word', () => {
    expect(ids('lừa đảo tình cảm')).toContain('romance');
    expect(ids('trúng thưởng iphone')).toContain('prize');
    expect(ids('zzz')).toEqual([]);
  });

  it.each([
    ['lừa đảo tình cảm', 'romance'],
    ['hẹn hò', 'romance'],
    ['shiper', 'delivery'],
    ['vay nóng', 'loan'],
    ['đòi nợ', 'debt'],
    ['cắt điện', 'utility'],
    ['tống tiền', 'sextortion'],
    ['trúng thưởng iphone', 'prize'],
    ['tiền ảo', 'invest'],
    ['giả công an', 'police'],
    ['lấy lại tiền', 'recovery'],
    ['việc làm online', 'job'],
    ['mua hàng online', 'shop'],
    ['bill giả', 'receipt'],
    ['hoàn tiền shopee', 'refund'],
    ['giả sếp', 'boss'],
    ['đổi số tài khoản', 'boss'],
    ['thuê trọ', 'rent'],
    ['đổi tiền mới', 'cash'],
    ['từ thiện', 'charity'],
    ['bộ đội đặt cơm', 'order'],
    ['khóa facebook', 'page'],
  ])('puts the scam called %j first', (query, id) => expect(ids(query)[0]).toBe(id));

  it('keeps the usual order when nothing but punctuation is typed', () => {
    expect(ids('?')).toEqual(SCAM_TYPES.map(({ id }) => id));
  });

  it('lists everything when nothing but punctuation is typed', () => {
    expect(findScams('  ?! ', 'en')).toHaveLength(SCAM_TYPES.length);
  });
});
