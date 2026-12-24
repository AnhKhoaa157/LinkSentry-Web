import * as z from 'zod/mini';

const STORAGE_KEY = 'linksentry.prepared';

/** The steps ticked on this device. */
export function readDone(): ReadonlySet<string> {
  try {
    return new Set(z.array(z.string()).parse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')));
  } catch {
    // Storage is blocked, or holds something else: start with nothing ticked.
    return new Set();
  }
}

export function writeDone(ids: ReadonlySet<string>) {
  try {
    if (ids.size > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage is blocked or full; the ticks then last as long as the page.
  }
}
