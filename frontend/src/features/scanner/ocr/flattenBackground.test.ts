import { describe, expect, it } from 'vitest';

import { flattenBackground } from '@/features/scanner/ocr/flattenBackground';

const SIZE = 96;

/** A plain area with a thin stroke down the middle of every 12 pixels, as letters have. */
function picture(paper: number[], ink: number[]) {
  const pixels = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (let i = 0; i < SIZE * SIZE; i++) {
    pixels.set([...(i % 12 < 2 ? ink : paper), 255], i * 4);
  }
  return pixels;
}

describe('flattenBackground', () => {
  it.each([
    ['white on purple', [160, 51, 255], [255, 255, 255]],
    ['light grey on black', [48, 48, 48], [228, 230, 235]],
    ['black on white', [255, 255, 255], [17, 17, 17]],
  ])('makes %s dark on light', (_name, paper, ink) => {
    const pixels = picture(paper, ink);
    flattenBackground(pixels, SIZE, SIZE);

    expect(pixels[0]).toBeLessThan(60);
    expect(pixels[6 * 4]).toBeGreaterThan(200);
    expect([pixels[0], pixels[1], pixels[2], pixels[3]]).toEqual([pixels[0], pixels[0], pixels[0], 255]);
  });

  it('leaves an area without letters plain', () => {
    const pixels = picture([90, 120, 200], [90, 120, 200]);
    flattenBackground(pixels, SIZE, SIZE);

    expect(new Set(pixels.filter((_, i) => i % 4 === 0)).size).toBe(1);
  });
});
