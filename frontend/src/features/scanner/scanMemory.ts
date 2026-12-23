import { createContext } from 'react';

import type { ScannerView } from '@/features/scanner/scannerView';
import type { ScanData, ScanResponse } from '@/features/scanner/schemas/scanResponse';

interface Kept {
  /** The visit of the page it was seen on, which going back returns to. */
  readonly visit: string;
  readonly view: ScannerView;
  readonly response: ScanResponse | null;
}

/**
 * What the scanner shows, kept while the visitor looks at another page such as the help: a result
 * that is gone on the way back would cost a second free scan. It lives in memory only, so closing
 * or reloading the page clears it.
 */
export function createScanMemory() {
  let kept: Kept | null = null;
  const checked = new Map<string, ScanData>();
  return {
    kept: () => kept,
    keep: (next: Kept) => {
      kept = next;
    },
    /** The result of a link that was checked in a list. */
    checked: (link: string) => checked.get(link),
    keepChecked: (link: string, result: ScanData) => {
      checked.set(link, result);
    },
  };
}

/** Provided by the shell of the web app. Null where nothing is kept. */
export const ScanMemoryContext = createContext<ReturnType<typeof createScanMemory> | null>(null);
