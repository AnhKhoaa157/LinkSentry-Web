import { describe, expect, it } from 'vitest';

import { dialLink, hotlineOwner, HOTLINES } from '@/features/official/hotlines';
import { OFFICIAL_SITES } from '@/features/official/officialSites';
import { readPhoneNumber } from '@/features/scanner/phoneNumber';

describe('HOTLINES', () => {
  it.each(HOTLINES)('gives $name a number that can be a hotline, under the name of its site', (hotline) => {
    expect(OFFICIAL_SITES.find(({ id }) => id === hotline.id)?.name).toBe(hotline.name);
    const phone = readPhoneNumber(hotline.number);
    if (hotline.id !== 'evn') {
      expect(phone?.kind).toMatch(/^(?:paidHotline|freeHotline|landline)$/);
    }
    expect(hotlineOwner(phone?.number ?? '')).toBe(hotline);
    expect(dialLink(hotline)).toMatch(/^tel:(?:\d{8,11}|1558)$/);
  });

  it('is in the order of the names, without the same number twice', () => {
    const names = HOTLINES.map(({ name }) => name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
    expect(new Set(HOTLINES.map(dialLink)).size).toBe(HOTLINES.length);
  });
});

describe('hotlineOwner', () => {
  it('knows nobody for another number, even one digit away', () => {
    expect(hotlineOwner('1900545414')).toBeUndefined();
    expect(hotlineOwner('')).toBeUndefined();
  });
});
