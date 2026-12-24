import { expect, it } from 'vitest';

import { helpPath } from '@/features/help/helpPart';

it('opens the part that fits what the message asks for', () => {
  expect(helpPath(['official', 'forward', 'hurry'])).toBe('/help#sim');
  expect(helpPath(['pay', 'app'])).toBe('/help#installed');
  expect(helpPath(['pay', 'papers'])).toBe('/help#identity');
  expect(helpPath(['prize'])).toBe('/help');
  expect(helpPath([])).toBe('/help');
});
