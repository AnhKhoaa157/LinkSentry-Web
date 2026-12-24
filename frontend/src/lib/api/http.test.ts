import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createHttpClient, HttpError } from '@/lib/api/http';

const client = createHttpClient({ baseUrl: 'https://api.test' });
const answers = (body: string, status = 200) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(body, { status }));

describe('createHttpClient', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('writes the parameters that have a value into the address', async () => {
    const sent = answers('[]');
    await client.get('/items', { params: { page: 2, risk: undefined, after: 'a+b/c=&d' } });
    expect(sent.mock.calls[0]?.[0]).toBe('https://api.test/items?page=2&after=a%2Bb%2Fc%3D%26d');
  });

  it('says that the body is JSON only when there is one, and sends no cookies', async () => {
    const sent = answers('{"id":1}');
    await expect(
      client.post('/items', { name: 'ă' }, { headers: { 'Accept-Language': 'vi' } }),
    ).resolves.toEqual({
      data: { id: 1 },
    });
    expect(sent.mock.calls[0]?.[1]).toMatchObject({
      method: 'POST',
      body: '{"name":"ă"}',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json', 'Accept-Language': 'vi' },
    });

    sent.mockResolvedValue(new Response(null, { status: 204 }));
    await expect(client.post('/logout')).resolves.toEqual({ data: '' });
    expect(sent.mock.calls[1]?.[1]?.headers).not.toHaveProperty('Content-Type');
  });

  it('keeps what the server says about a failure, also when it is not JSON', async () => {
    answers('{"code":"X"}', 400);
    await expect(client.get('/')).rejects.toMatchObject({ response: { status: 400, data: { code: 'X' } } });
    answers('<html>', 502);
    await expect(client.get('/')).rejects.toMatchObject({ response: { status: 502, data: '<html>' } });
  });

  it('gives up without an answer when it takes too long or the caller stops it', async () => {
    vi.useFakeTimers();
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      (_, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('', 'AbortError')));
        }),
    );
    const failed = vi.fn((error: unknown) => error);

    const slow = client.get('/', { timeout: 5_000 }).catch(failed);
    await vi.advanceTimersByTimeAsync(4_999);
    expect(failed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(await slow).toEqual(new HttpError());

    const controller = new AbortController();
    const stopped = client.get('/', { signal: controller.signal }).catch(failed);
    await vi.advanceTimersByTimeAsync(0);
    controller.abort();
    expect(await stopped).toHaveProperty('response', undefined);
  });

  it('sends nothing for a caller that already stopped', async () => {
    const sent = answers('{}');
    await expect(client.get('/', { signal: AbortSignal.abort() })).rejects.toBeInstanceOf(HttpError);
    expect(sent).not.toHaveBeenCalled();
  });
});
