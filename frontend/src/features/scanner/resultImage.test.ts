import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  drawResultImage,
  mainReasons,
  sendResultImage,
  unlinkedDomain,
  type ResultImageText,
} from '@/features/scanner/resultImage';
import type { Finding } from '@/features/scanner/schemas/scanResponse';

const finding = (title: string, points: number): Finding => ({
  ruleId: title,
  severity: 'LOW',
  points,
  title,
  explanation: '',
});

const text: ResultImageText = {
  riskLevel: 'HIGH',
  score: 65,
  date: '22 thg 12, 2026',
  domainLabel: 'Domain',
  domain: 'vcb-rewards[.]com',
  levelLabel: 'High risk',
  reasonsLabel: 'Main reasons',
  reasons: ['A reason long enough to need more than a single line of the picture'],
  moreReasons: 'and 2 more',
  action: 'Avoid opening the link.',
  note: 'It cannot prove that a destination is safe.',
  site: null,
};

/** Records what is written; every character is 20 units wide. */
function stubCanvas() {
  const written: string[] = [];
  const context = {
    canvas: { width: 0, height: 0 },
    measureText: (value: string) => ({ width: value.length * 20 }),
    fillText: (value: string) => void written.push(value),
    fillRect: vi.fn(),
    drawImage: vi.fn(),
    beginPath: vi.fn(),
    roundRect: vi.fn(),
    fill: vi.fn(),
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) => done(new Blob(['png'])));
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
  return written;
}

describe('unlinkedDomain', () => {
  it('breaks every dot', () => {
    expect(unlinkedDomain('vietcombank.com.vn')).toBe('vietcombank[.]com[.]vn');
  });
});

describe('mainReasons', () => {
  it('keeps the three findings that weigh most and counts the rest', () => {
    const findings = [finding('a', 5), finding('b', 30), finding('c', 10), finding('d', 10), finding('e', 0)];

    expect(mainReasons(findings)).toEqual({ titles: ['b', 'c', 'd'], more: 1 });
    expect(mainReasons([])).toEqual({ titles: [], more: 0 });
  });
});

describe('drawResultImage', () => {
  it('writes the domain, score, level, reasons and caveat, even without the logo', async () => {
    const written = stubCanvas();

    await expect(drawResultImage(text)).resolves.toBeInstanceOf(Blob);

    for (const part of [text.domain, '65', '/100', text.levelLabel, text.moreReasons, text.note]) {
      expect(written).toContain(part);
    }
  });

  it('never shortens a long domain', async () => {
    const written = stubCanvas();
    const domain = `${'a'.repeat(60)}[.]com`;

    await drawResultImage({ ...text, domain });

    const start = written.lastIndexOf('a'.repeat(46));
    expect(written.slice(start, start + 2).join('')).toBe(domain);
  });
});

describe('sendResultImage', () => {
  let clicked: string[];

  beforeEach(() => {
    clicked = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push(this.download);
    });
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: vi.fn() }));
  });

  afterEach(() => vi.restoreAllMocks());

  function stubSharing(coarse: boolean, share: () => Promise<void>) {
    vi.stubGlobal('navigator', { canShare: () => true, share });
    vi.stubGlobal('matchMedia', () => ({ matches: coarse }));
  }

  it('opens the share sheet on a phone', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    stubSharing(true, share);

    await expect(sendResultImage(new Blob())).resolves.toBe('shared');
    expect(share).toHaveBeenCalledOnce();
    expect(clicked).toEqual([]);
  });

  it('does nothing more when the share sheet is closed', async () => {
    stubSharing(true, () => Promise.reject(new DOMException('', 'AbortError')));

    await expect(sendResultImage(new Blob())).resolves.toBe('cancelled');
    expect(clicked).toEqual([]);
  });

  it('saves the picture on a computer, and where sharing is refused', async () => {
    stubSharing(false, () => Promise.resolve());
    await expect(sendResultImage(new Blob())).resolves.toBe('saved');

    stubSharing(true, () => Promise.reject(new DOMException('', 'NotAllowedError')));
    await expect(sendResultImage(new Blob())).resolves.toBe('saved');
    expect(clicked).toEqual(['linksentry.png', 'linksentry.png']);
  });
});
