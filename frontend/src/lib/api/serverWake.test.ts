import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  GIVE_UP_AFTER_MS,
  markServerAnswered,
  markServerSilent,
  NOTICE_AFTER_MS,
  useServerWakingSince,
  waitForServer,
} from '@/lib/api/serverWake';
import { HttpError } from '@/lib/api/http';
import { probeClient } from '@/lib/api/serverWake';

const UP = { data: { status: 'UP', service: 'linksentry-api' } };
const NO_ANSWER = new HttpError();

describe('waitForServer', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.useFakeTimers();
    markServerSilent();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not ask again while the server has answered recently', async () => {
    const health = vi.spyOn(probeClient, 'get').mockResolvedValue(UP);

    markServerAnswered();
    await waitForServer();
    expect(health).not.toHaveBeenCalled();

    // The host stops the server after 15 idle minutes, so an old answer proves nothing.
    vi.advanceTimersByTime(10 * 60_000);
    await waitForServer();
    expect(health).toHaveBeenCalledOnce();
  });

  it('asks until the API itself answers, once for every caller, and shows since when it waits', async () => {
    const health = vi
      .spyOn(probeClient, 'get')
      .mockRejectedValueOnce(NO_ANSWER)
      .mockResolvedValueOnce({ data: '<html>Starting…</html>' })
      .mockResolvedValue(UP);
    const startedAt = Date.now();
    const { result } = renderHook(() => useServerWakingSince());
    const settled = vi.fn();

    const waits = Promise.all([waitForServer(), waitForServer()]).then(settled);
    expect(result.current).toBeNull();

    await act(() => vi.advanceTimersByTimeAsync(NOTICE_AFTER_MS));
    expect(result.current).toBe(startedAt);
    expect(settled).not.toHaveBeenCalled();

    await act(() => vi.advanceTimersByTimeAsync(3_000));
    await waits;
    expect(health).toHaveBeenCalledTimes(3);
    expect(result.current).toBeNull();
  });

  it('shows nothing for a server that is only a little slow', async () => {
    vi.spyOn(probeClient, 'get').mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(UP), NOTICE_AFTER_MS - 1)),
    );
    const { result } = renderHook(() => useServerWakingSince());

    const wait = waitForServer();
    await act(() => vi.advanceTimersByTimeAsync(NOTICE_AFTER_MS));

    await wait;
    expect(result.current).toBeNull();
  });

  it('fails like a network error once it has waited long enough, and a later call tries again', async () => {
    const health = vi.spyOn(probeClient, 'get').mockRejectedValue(NO_ANSWER);

    const failed = expect(waitForServer()).rejects.toBeInstanceOf(HttpError);
    await vi.advanceTimersByTimeAsync(GIVE_UP_AFTER_MS);
    await failed;

    health.mockResolvedValue(UP);
    await expect(waitForServer()).resolves.toBeUndefined();
  });

  it('does not count the time a phone kept the page suspended', async () => {
    const health = vi.spyOn(probeClient, 'get').mockRejectedValue(NO_ANSWER);
    const settled = vi.fn();
    void waitForServer().then(settled, settled);

    await vi.advanceTimersByTimeAsync(1_000);
    vi.setSystemTime(Date.now() + 2 * GIVE_UP_AFTER_MS);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(settled).not.toHaveBeenCalled();

    health.mockResolvedValue(UP);
    await vi.advanceTimersByTimeAsync(3_000);
    expect(settled).toHaveBeenCalledOnce();
  });
});
