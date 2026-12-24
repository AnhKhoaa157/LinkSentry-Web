/**
 * The web app's service worker, built to /sw.js (see vite.config.ts).
 *
 * It answers the share POST of the Web Share Target without the network and hands the shared text or
 * picture to the page (see shareTarget.ts), and it lets the app open offline (see offline.ts). Every
 * other request, such as those to the API, goes to the network as usual.
 */
import { isKeptOffline, keepStart, respond } from '@/pwa/offline';
import { createShareInbox, handleShareRequest, SHARE_TARGET_PATH, TAKE_SHARED_LINK } from '@/pwa/shareTarget';

// Minimal service-worker types. The app's tsconfig uses the DOM library, and the
// WebWorker library cannot be loaded next to it.
interface ExtendableEvent extends Event {
  waitUntil(promise: Promise<unknown>): void;
}

interface FetchEvent extends ExtendableEvent {
  readonly request: Request;
  respondWith(response: Promise<Response> | Response): void;
}

interface ServiceWorkerScope {
  readonly location: Location;
  readonly clients: { claim(): Promise<void> };
  skipWaiting(): Promise<void>;
  addEventListener(type: 'install' | 'activate', listener: (event: ExtendableEvent) => void): void;
  addEventListener(type: 'fetch', listener: (event: FetchEvent) => void): void;
  addEventListener(type: 'message', listener: (event: MessageEvent<unknown>) => void): void;
}

const worker = self as unknown as ServiceWorkerScope;
const inbox = createShareInbox();

worker.addEventListener('install', (event) => {
  // Without a copy for later the worker still serves its other purpose.
  event.waitUntil(Promise.all([worker.skipWaiting(), keepStart().catch(() => undefined)]));
});

worker.addEventListener('activate', (event) => {
  event.waitUntil(worker.clients.claim());
});

worker.addEventListener('fetch', (event) => {
  const { request } = event;
  if (isKeptOffline(request, worker.location.origin)) {
    event.respondWith(respond(request, (work) => event.waitUntil(work)));
    return;
  }
  if (request.method !== 'POST') {
    return;
  }
  const url = new URL(request.url);
  if (url.origin === worker.location.origin && url.pathname === SHARE_TARGET_PATH) {
    event.respondWith(handleShareRequest(request, inbox));
  }
});

worker.addEventListener('message', (event) => {
  const port = event.ports[0];
  const type = (event.data as { type?: unknown } | null)?.type;
  if (port !== undefined && type === TAKE_SHARED_LINK) {
    port.postMessage(inbox.take());
  }
});
