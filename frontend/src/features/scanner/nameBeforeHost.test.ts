import { describe, expect, it } from 'vitest';

import { hasNameBeforeHost, withoutNameBeforeHost } from '@/features/scanner/nameBeforeHost';

describe('nameBeforeHost', () => {
  it.each([
    ['https://vietcombank.com.vn@evil.top', 'https://evil.top'],
    ['https://vietcombank.com.vn:443@evil.top:8443/a?b#c', 'https://evil.top:8443/a?b#c'],
    ['HTTP://a@b@evil.top/x@y', 'HTTP://evil.top/x@y'],
  ])('leaves out what stands before the host of %s', (link, expected) => {
    expect(hasNameBeforeHost(link)).toBe(true);
    expect(withoutNameBeforeHost(link)).toBe(expected);
    expect(new URL(withoutNameBeforeHost(link)).host).toBe(new URL(link).host);
  });

  it.each([
    'https://www.tiktok.com/@someone/video/1',
    'https://example.com?to=a@b.com',
    'https://example.com#@x',
    'https://evil.top\\@vietcombank.com.vn',
  ])('knows that "@" after the host is no name: %s', (link) => {
    expect(hasNameBeforeHost(link)).toBe(false);
    expect(withoutNameBeforeHost(link)).toBe(link);
  });
});
