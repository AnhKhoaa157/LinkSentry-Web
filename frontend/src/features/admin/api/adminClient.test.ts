import { beforeEach, describe, expect, it, vi } from 'vitest';

import { adminApiClient } from '@/features/admin/api/adminClient';
import { markServerAnswered } from '@/lib/api/serverWake';

describe('adminApiClient authentication boundary', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    markServerAnswered();
  });

  it('attaches the admin sessionStorage bearer, never the end-user key, and never localStorage', async () => {
    sessionStorage.setItem('linksentry.admin.accessToken', 'test-only-admin-token');
    sessionStorage.setItem('linksentry.accessToken', 'end-user-token-should-not-be-sent');
    const sent = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{"ok":true}'));

    await adminApiClient.get('/api/v1/admin-auth/session');

    expect(new Headers(sent.mock.calls[0]?.[1]?.headers).get('Authorization')).toBe(
      'Bearer test-only-admin-token',
    );
    expect(localStorage.getItem('linksentry.admin.accessToken')).toBeNull();
  });

  it('clears only the admin bearer and emits the admin session event on a 401 response', async () => {
    sessionStorage.setItem('linksentry.admin.accessToken', 'test-only-admin-token');
    sessionStorage.setItem('linksentry.accessToken', 'unrelated-end-user-token');
    const unauthorized = vi.fn();
    window.addEventListener('linksentry:admin:unauthorized', unauthorized);
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('{"code":"UNAUTHORIZED","message":"Authentication is required."}', { status: 401 }),
    );

    await expect(adminApiClient.get('/api/v1/admin-auth/session')).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      isNetworkError: false,
    });

    expect(sessionStorage.getItem('linksentry.admin.accessToken')).toBeNull();
    expect(sessionStorage.getItem('linksentry.accessToken')).toBe('unrelated-end-user-token');
    expect(unauthorized).toHaveBeenCalledTimes(1);
    window.removeEventListener('linksentry:admin:unauthorized', unauthorized);
  });
});
