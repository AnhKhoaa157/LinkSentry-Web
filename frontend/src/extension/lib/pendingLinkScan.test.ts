import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  isScannableLink,
  parkPendingLinks,
  PENDING_LINK_KEY,
  PENDING_LINK_TTL_MS,
  takePendingLinks,
} from '@/extension/lib/pendingLinkScan';

function stubChrome(initial: Record<string, unknown> = {}) {
  const store = new Map<string, unknown>(Object.entries(initial));
  const session = {
    get: vi.fn(async (key: string) => (store.has(key) ? { [key]: store.get(key) } : {})),
    set: vi.fn(async (items: Record<string, unknown>) => {
      for (const [key, value] of Object.entries(items)) {
        store.set(key, value);
      }
    }),
    remove: vi.fn(async (key: string) => {
      store.delete(key);
    }),
  };
  const action = {
    setBadgeText: vi.fn().mockResolvedValue(undefined),
    setBadgeBackgroundColor: vi.fn().mockResolvedValue(undefined),
  };
  vi.stubGlobal('chrome', { storage: { session }, action });
  return { store, action };
}

describe('pending link hand-off', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('accepts only absolute http(s) links within the API length limit', () => {
    expect(isScannableLink('https://example.com/a')).toBe(true);
    expect(isScannableLink('http://example.com')).toBe(true);
    for (const value of [
      'javascript:alert(1)',
      'data:text/html,hello',
      'file:///etc/passwd',
      'chrome://settings',
      'ftp://example.com',
      'not a url',
      '',
      undefined,
      null,
      42,
      `https://example.com/${'a'.repeat(2048)}`,
    ]) {
      expect(isScannableLink(value)).toBe(false);
    }
  });

  it('parks a link with an expiry and hands it over exactly once', async () => {
    const { store, action } = stubChrome();

    await parkPendingLinks(['https://example.com/a', 'https://example.com/b'], 1_000);
    expect(store.get(PENDING_LINK_KEY)).toEqual({
      urls: ['https://example.com/a', 'https://example.com/b'],
      expiresAt: 1_000 + PENDING_LINK_TTL_MS,
    });

    expect(await takePendingLinks(2_000)).toEqual(['https://example.com/a', 'https://example.com/b']);
    expect(store.has(PENDING_LINK_KEY)).toBe(false);
    expect(action.setBadgeText).toHaveBeenCalledWith({ text: '' });
    expect(await takePendingLinks(2_000)).toBeNull();
  });

  it('parks only http(s) links, and never more than the largest batch', async () => {
    const { store } = stubChrome();

    await parkPendingLinks(['javascript:alert(1)', 'https://example.com/a'], 0);
    expect(store.get(PENDING_LINK_KEY)).toMatchObject({ urls: ['https://example.com/a'] });

    await parkPendingLinks(Array.from({ length: 80 }, (_, index) => `https://example.com/${index}`));
    expect(await takePendingLinks()).toHaveLength(50);
  });

  it('hands over an empty list, so that the popup can say that the text held no link', async () => {
    stubChrome();

    await parkPendingLinks([]);

    expect(await takePendingLinks()).toEqual([]);
  });

  it('discards an expired or malformed hand-off instead of scanning it', async () => {
    const expired = stubChrome({ [PENDING_LINK_KEY]: { urls: ['https://example.com/a'], expiresAt: 999 } });
    expect(await takePendingLinks(1_000)).toBeNull();
    expect(expired.store.has(PENDING_LINK_KEY)).toBe(false);

    stubChrome({ [PENDING_LINK_KEY]: { urls: ['javascript:alert(1)'], expiresAt: 5_000 } });
    expect(await takePendingLinks(1_000)).toBeNull();

    stubChrome({ [PENDING_LINK_KEY]: 'https://example.com/a' });
    expect(await takePendingLinks(1_000)).toBeNull();
  });

  it('returns null when session storage is unavailable', async () => {
    vi.stubGlobal('chrome', { tabs: {} });
    expect(await takePendingLinks()).toBeNull();
  });
});
