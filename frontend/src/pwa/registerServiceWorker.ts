/** The pages that need nothing from the server. */
const OFFLINE_PAGES = [
  () => import('@/pages/HelpPage'),
  () => import('@/features/pay/PayPage'),
  () => import('@/features/call/CallPage'),
  () => import('@/features/prepare/PreparePage'),
  () => import('@/features/scams/ScamsPage'),
  () => import('@/features/official/OfficialPage'),
];

/**
 * Registers the service worker (built to /sw.js) once the page has loaded. A failure only disables
 * sharing into the app and opening it offline, so it is ignored.
 */
export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) {
    return;
  }
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined);

    // Someone who installed the app may need these pages without a network. The worker keeps them.
    if (window.matchMedia('(display-mode: standalone)').matches) {
      void navigator.serviceWorker.ready
        .then(() => Promise.all(OFFLINE_PAGES.map((load) => load())))
        .catch(() => undefined);
    }
  });
}
