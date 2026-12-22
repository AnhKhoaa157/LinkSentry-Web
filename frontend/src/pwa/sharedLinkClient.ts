import { findLinks } from '@/features/scanner/findLinks';

/**
 * Page side of the Web Share Target: takes the text the service worker is
 * holding (see shareTarget.ts) when the app was opened from the share sheet.
 *
 * Deliberately does not import shareTarget.ts, so the service-worker bundle
 * stays self-contained. sharedLinkClient.test.ts checks that the constants
 * below match.
 */
export const SHARED_LAUNCH_PARAM = 'shared';
export const TAKE_SHARED_LINK = 'linksentry/take-shared-link';
const WAIT_MS = 3_000;

export type SharedLinkResult = { kind: 'none' } | { kind: 'missing' } | { kind: 'text'; text: string };

/** True when this page load is a share-target launch (`/?shared=1`). */
export function isSharedLaunch(): boolean {
  return new URLSearchParams(window.location.search).get(SHARED_LAUNCH_PARAM) === '1';
}

/**
 * Removes the launch marker from the address bar, then asks the service worker
 * for what was shared and returns the first text with a link in it. `missing`
 * means this was a share launch but no link arrived: the share had none, or the
 * worker could not be reached in time.
 */
export async function takeSharedLink(waitMs: number = WAIT_MS): Promise<SharedLinkResult> {
  if (!isSharedLaunch()) {
    return { kind: 'none' };
  }

  const address = new URL(window.location.href);
  address.searchParams.delete(SHARED_LAUNCH_PARAM);
  window.history.replaceState(window.history.state, '', address.pathname + address.search + address.hash);

  const worker = await activeServiceWorker(waitMs);
  if (worker === null) {
    return { kind: 'missing' };
  }
  const text = (await askWorker(worker, waitMs)).find((shared) => findLinks(shared).length > 0);
  return text === undefined ? { kind: 'missing' } : { kind: 'text', text };
}

async function activeServiceWorker(waitMs: number): Promise<ServiceWorker | null> {
  if (!('serviceWorker' in navigator)) {
    return null;
  }
  const timeout = new Promise<null>((resolve) => window.setTimeout(() => resolve(null), waitMs));
  const registration = await Promise.race([navigator.serviceWorker.ready, timeout]);
  return registration?.active ?? null;
}

function askWorker(worker: ServiceWorker, waitMs: number): Promise<readonly string[]> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const finish = (texts: readonly string[]) => {
      window.clearTimeout(timer);
      channel.port1.close();
      resolve(texts);
    };
    const timer = window.setTimeout(() => finish([]), waitMs);
    channel.port1.onmessage = (event: MessageEvent<unknown>) => {
      const texts = (event.data as { texts?: unknown } | null)?.texts;
      finish(Array.isArray(texts) ? texts.filter((text) => typeof text === 'string') : []);
    };
    worker.postMessage({ type: TAKE_SHARED_LINK }, [channel.port2]);
  });
}
