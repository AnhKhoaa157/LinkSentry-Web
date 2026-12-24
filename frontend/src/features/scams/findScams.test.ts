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

  it('lists everything when nothing but punctuation is typed', () => {
    expect(findScams('  ?! ', 'en')).toHaveLength(SCAM_TYPES.length);
  });
});
