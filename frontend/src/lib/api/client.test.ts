import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/client';
import { markServerAnswered, markServerSilent, probeClient } from '@/lib/api/serverWake';
import { deviceCredentialStorage } from '@/lib/device/deviceCredentialStorage';

const answer = (status: number, body: unknown) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
const server = (respond: () => Response = () => answer(200, { ok: true })) =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => respond());
const headersOf = (sent: ReturnType<typeof server>) => new Headers(sent.mock.calls[0]?.[1]?.headers);

describe('apiClient device credential boundary', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    markServerAnswered();
  });

  it('attaches the stored device credential as Authorization: Device <credential>', async () => {
    await deviceCredentialStorage.set('test-only-credential');
    const sent = server();

    await apiClient.get('/api/v1/devices/me');

    expect(headersOf(sent).get('Authorization')).toBe('Device test-only-credential');
  });

  it('sends no Authorization header at all when no credential is stored', async () => {
    const sent = server();

    await apiClient.post('/api/v1/scans', { url: 'https://example.com/' });

    expect(headersOf(sent).has('Authorization')).toBe(false);
  });

  it('never clears the stored credential on a 401 — an unlicensed device is a normal, not an error, state', async () => {
    await deviceCredentialStorage.set('test-only-credential');
    server(() => answer(401, { code: 'UNAUTHORIZED', message: 'Authentication is required.' }));

    await expect(apiClient.get('/api/v1/scans/2ce16fb9-d52d-4310-8d45-a4e48f31889e')).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      isNetworkError: false,
    });

    await expect(deviceCredentialStorage.get()).resolves.toBe('test-only-credential');
  });

  it('rejects with a safe error instead of retaining the credential or submitted body', async () => {
    const credential = 'test-only-credential';
    const rawUrl = 'https://user:password@example.com/account?token=query-sentinel#fragment-sentinel';
    await deviceCredentialStorage.set(credential);
    server(() => answer(500, { code: 'INTERNAL_ERROR', message: 'safe message' }));

    let caught: unknown;
    try {
      await apiClient.post('/api/v1/scans', { url: rawUrl });
    } catch (error) {
      caught = error;
    }

    expect(caught).toMatchObject({ code: 'INTERNAL_ERROR', isNetworkError: false });
    const serialized = JSON.stringify(caught);
    expect(serialized).not.toContain(credential);
    expect(serialized).not.toContain(rawUrl);
    expect(serialized).not.toContain('query-sentinel');
    expect(serialized).not.toContain('fragment-sentinel');
  });
});

describe('apiClient and a sleeping server', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    markServerSilent();
  });

  it('sends a request once, only after the server is up, with the credential stored by then', async () => {
    let wake: (() => void) | undefined;
    vi.spyOn(probeClient, 'get').mockReturnValue(
      new Promise((resolve) => {
        wake = () => resolve({ data: { status: 'UP' } });
      }),
    );
    const sent = server();

    const request = apiClient.post('/api/v1/scans', { url: 'https://example.com/' });
    await Promise.resolve();
    expect(sent).not.toHaveBeenCalled();

    await deviceCredentialStorage.set('credential-from-meanwhile');
    wake?.();
    await request;
    expect(sent).toHaveBeenCalledOnce();
    expect(headersOf(sent).get('Authorization')).toBe('Device credential-from-meanwhile');
  });

  it.each([
    [
      'no answer',
      () => {
        throw new TypeError('Failed to fetch');
      },
    ],
    ['an answer from the host instead of the API', () => answer(502, '<html>502 Bad Gateway</html>')],
  ])('checks the server again after %s, and never repeats the failed request itself', async (_, respond) => {
    const health = vi.spyOn(probeClient, 'get').mockResolvedValue({ data: { status: 'UP' } });
    const sent = server(respond);
    markServerAnswered();

    await expect(apiClient.post('/api/v1/scans', {})).rejects.toBeDefined();
    expect(sent).toHaveBeenCalledOnce();
    expect(health).not.toHaveBeenCalled();

    server();
    await apiClient.get('/api/v1/devices/me');
    await apiClient.get('/api/v1/devices/me');
    expect(health).toHaveBeenCalledOnce();
  });
});
