import { lazy, type ComponentType } from 'react';

import { PageLoadError } from '@/app/PageLoadError';

/**
 * A page in a file of its own, so that visitors download only the pages they open. The file is gone
 * when a newer version went live since the visit began, or when the network is; the page then says so.
 */
export function lazyPage(load: () => Promise<ComponentType>) {
  return lazy(async () => ({ default: await load().catch(() => PageLoadError) }));
}
