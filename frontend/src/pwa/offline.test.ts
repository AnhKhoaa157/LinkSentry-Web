import { describe, expect, it } from 'vitest';

import { isKeptOffline } from '@/pwa/offline';

const ORIGIN = 'https://web.invalid';

describe('isKeptOffline', () => {
  it.each([
    ['/assets/index-abc.js', true],
    ['/brand/linksentry-mark.png', true],
    ['/theme-init.js', true],
    ['/assets/tesseract-core-simd-lstm.wasm-abc.js', false],
    ['/assets/vie.traineddata-abc.gz', false],
    ['/sitemap.xml', false],
    ['https://api.invalid/assets/scan.js', false],
  ])('for %s is %s', (address, expected) => {
    expect(isKeptOffline(new Request(new URL(address, ORIGIN)), ORIGIN)).toBe(expected);
  });

  it('leaves what is posted alone', () => {
    const request = new Request(`${ORIGIN}/assets/index-abc.js`, { method: 'POST' });
    expect(isKeptOffline(request, ORIGIN)).toBe(false);
  });
});
