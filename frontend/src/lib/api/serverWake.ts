import { useSyncExternalStore } from 'react';

import { createHttpClient, HttpError } from '@/lib/api/http';
import { env } from '@/lib/config/env';

/**
 * Waits for a sleeping API server before anything is sent to it.
 *
 * The free hosting plan stops the server after 15 idle minutes, and starting it again takes about a
 * minute. A scan sent meanwhile would time out in the browser, yet the server could still
 * handle it once it is up, which would use up a trial scan nobody sees. So a request that finds
 * no recent sign of life first waits here for the health endpoint, which has no side effects.
 */

/** Well under the 15 idle minutes after which the host stops the server. */
const AWAKE_FOR_MS = 10 * 60_000;
const PROBE_TIMEOUT_MS = 15_000;
const PROBE_PAUSE_MS = 3_000;
/** A running server answers well within this time, so its visitors never see the notice. */
export const NOTICE_AFTER_MS = 3_000;
export const GIVE_UP_AFTER_MS = 6 * 60_000;

let lastAnswerAt = Number.NEGATIVE_INFINITY;
let wakeUp: Promise<void> | null = null;
let wakingSince: number | null = null;
const listeners = new Set<() => void>();

/** Records that the API itself, not the host in front of it, has just answered. */
export function markServerAnswered(): void {
  lastAnswerAt = Date.now();
}

/** Records that a request got no answer from the API, so the next one checks the server first. */
export function markServerSilent(): void {
  lastAnswerAt = Number.NEGATIVE_INFINITY;
}

/**
 * Resolves at once when the server answered recently, otherwise as soon as it answers again.
 * Every caller shares one wait. It fails like a network error after {@link GIVE_UP_AFTER_MS}.
 */
export function waitForServer(): Promise<void> {
  if (Date.now() - lastAnswerAt < AWAKE_FOR_MS) {
    return Promise.resolve();
  }
  wakeUp ??= pollUntilAwake().finally(() => {
    wakeUp = null;
  });
  return wakeUp;
}

/** When the current wait began, or null while the server is up or only briefly slow. */
export function useServerWakingSince(): number | null {
  return useSyncExternalStore(subscribe, () => wakingSince);
}

async function pollUntilAwake(): Promise<void> {
  const startedAt = Date.now();
  const notice = setTimeout(() => setWakingSince(startedAt), NOTICE_AFTER_MS);
  try {
    let waited = 0;
    while (waited < GIVE_UP_AFTER_MS) {
      const attemptAt = Date.now();
      if (await isHealthy()) {
        markServerAnswered();
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, PROBE_PAUSE_MS));
      // A phone can suspend the page for a long time; that is not time spent waiting.
      waited += Math.min(Date.now() - attemptAt, PROBE_TIMEOUT_MS + PROBE_PAUSE_MS);
    }
    throw new HttpError();
  } finally {
    clearTimeout(notice);
    setWakingSince(null);
  }
}

/** Not the shared client, which would wait for the server before asking whether it is up. */
export const probeClient = createHttpClient({ baseUrl: env.apiBaseUrl });

async function isHealthy(): Promise<boolean> {
  try {
    const { data } = await probeClient.get<{ status?: unknown } | null>('/api/v1/health', {
      timeout: PROBE_TIMEOUT_MS,
    });
    return data?.status === 'UP';
  } catch {
    return false;
  }
}

function setWakingSince(next: number | null): void {
  if (wakingSince !== next) {
    wakingSince = next;
    listeners.forEach((listener) => listener());
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
