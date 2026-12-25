import { describe, expect, it } from 'vitest';

import { SCAM_TYPES } from '@/features/scams/scamTypes';
import { SEASONS, seasonOf } from '@/features/scams/season';

describe('seasonOf', () => {
  it.each([
    [2026, 12, 14, 'autumn'],
    [2026, 12, 25, 'tet'],
    [2027, 1, 1, 'tet'],
    [2027, 2, 20, 'tet'],
    [2027, 2, 21, 'spring'],
    [2028, 2, 29, 'spring'],
    [2027, 6, 1, 'summer'],
    [2027, 8, 30, 'school'],
    [2027, 10, 1, 'autumn'],
  ])('on %i-%i-%i is %s', (year, month, day, id) => {
    expect(seasonOf(new Date(year, month - 1, day)).id).toBe(id);
  });

  it('only leads to stories that the scams page has, each once in a season', () => {
    const known = new Set(SCAM_TYPES.map((scam) => scam.id));
    for (const season of SEASONS) {
      const ids = season.stories.map(([id]) => id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.filter((id) => !known.has(id))).toEqual([]);
    }
  });

  it('lists the seasons in the order of the year', () => {
    const starts = SEASONS.map((season) => season.from);
    expect(starts).toEqual([...starts].sort());
  });
});
