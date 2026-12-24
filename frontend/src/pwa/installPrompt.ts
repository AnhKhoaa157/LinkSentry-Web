/**
 * Chrome's offer to install the app, kept until a button of ours asks for it.
 *
 * Only Android is offered it: there, installing adds LinkSentry to the share menu of other apps,
 * which is what makes it worth installing. Elsewhere the browser's own menu still works.
 */
interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

let offer: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setOffer(next: InstallPromptEvent | null): void {
  offer = next;
  listeners.forEach((listener) => listener());
}

/** Must run before the page renders: the browser makes its offer once, sometimes very early. */
export function watchInstallPrompt(): void {
  if (!/Android/.test(navigator.userAgent)) {
    return;
  }
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    setOffer(event as InstallPromptEvent);
  });
  window.addEventListener('appinstalled', () => setOffer(null));
}

export function subscribeToInstallPrompt(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function canInstall(): boolean {
  return offer !== null;
}

/** Safari on an iPhone has no such offer, only an item in its share sheet, and other apps' browsers lack that. */
export function canAddToHomeScreen(): boolean {
  return (
    /iPhone.*Version\/.*Safari\//.test(navigator.userAgent) &&
    !window.matchMedia('(display-mode: standalone)').matches
  );
}

/** Opens the browser's own dialog. An offer works once, so it is gone whatever the answer. */
export async function install(): Promise<void> {
  const current = offer;
  setOffer(null);
  await current?.prompt();
}
