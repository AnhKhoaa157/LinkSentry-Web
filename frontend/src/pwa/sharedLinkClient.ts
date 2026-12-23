import { findLinks } from '@/features/scanner/findLinks';

/**
 * Page side of the Web Share Target: takes the text or picture the service
 * worker is holding (see shareTarget.ts) when the app was opened from the share sheet.
 *
 * Deliberately does not import shareTarget.ts, so the service-worker bundle
 * stays self-contained. sharedLinkClient.test.ts checks that the constants
 * below match.
 */
export const SHARED_LAUNCH_PARAM = 'shared';
export const TAKE_SHARED_LINK = 'linksentry/take-shared-link';
const WAIT_MS = 3_000;

export type SharedLinkResult =
  { kind: 'none' } | { kind: 'missing' } | { kind: 'text'; text: string } | { kind: 'image'; image: Blob };

interface Share {
  readonly texts: readonly string[];
  readonly image: Blob | null;
}

/** True when this page load is a share-target launch (`/?shared=1`). */
export function isSharedLaunch(): boolean {
  return new URLSearchParams(window.location.search).get(SHARED_LAUNCH_PARAM) === '1';
}

/**
 * Removes the launch marker from the address bar, then asks the service worker
 * for what was shared: the first text with a link in it, or else the picture, or
 * else the text of the message. `missing` means this was a share launch but
 * nothing arrived: the share was empty, or the worker could not be reached in time.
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
  const { texts, image } = await askWorker(worker, waitMs);
  const withLink = texts.find((shared) => findLinks(shared).length > 0);
  if (withLink === undefined && image !== null) {
    return { kind: 'image', image };
  }
  const text = withLink ?? texts.find((shared) => shared.trim() !== '');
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

function askWorker(worker: ServiceWorker, waitMs: number): Promise<Share> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const finish = (share: Share) => {
      window.clearTimeout(timer);
      channel.port1.close();
      resolve(share);
    };
    const timer = window.setTimeout(() => finish({ texts: [], image: null }), waitMs);
    channel.port1.onmessage = (event: MessageEvent<unknown>) => {
      const share = event.data as { texts?: unknown; image?: unknown } | null;
      finish({
        texts: Array.isArray(share?.texts) ? share.texts.filter((text) => typeof text === 'string') : [],
        image: share?.image instanceof Blob ? share.image : null,
      });
    };
    worker.postMessage({ type: TAKE_SHARED_LINK }, [channel.port2]);
  });
}
