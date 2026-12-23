import { useCallback, useEffect, useRef, useState } from 'react';

import { useLicense } from '@/features/license/context/useLicense';
import { rememberChecks } from '@/features/recent/recentChecks';
import { postScan } from '@/features/scanner/api/postScan';
import type { ScanResponse } from '@/features/scanner/schemas/scanResponse';
import { normalizeApiError, type NormalizedApiError } from '@/lib/api/errors';
import { useLocale } from '@/lib/i18n/useLocale';

interface ScanState {
  readonly isPending: boolean;
  readonly response: ScanResponse | null;
  readonly error: NormalizedApiError | null;
}

const IDLE: ScanState = { isPending: false, response: null, error: null };

/** The scan of one link: a newer one, or leaving the page, calls it off. */
export function useLinkScan(initial: ScanResponse | null = null) {
  const { ensureReady } = useLicense();
  const { locale } = useLocale();
  const [state, setState] = useState<ScanState>({ ...IDLE, response: initial });
  const activeRef = useRef<AbortController | null>(null);

  // A scan still waiting for the server must not use up quota once nobody can see its result.
  useEffect(() => () => activeRef.current?.abort(), []);

  const start = useCallback(
    async (url: string) => {
      activeRef.current?.abort();
      const { signal } = (activeRef.current = new AbortController());
      setState({ ...IDLE, isPending: true });
      let result: ScanState;
      try {
        await ensureReady();
        const response = await postScan(url, { locale, signal });
        rememberChecks([response.data]);
        result = { ...IDLE, response };
      } catch (error: unknown) {
        result = { ...IDLE, error: normalizeApiError(error) };
      }
      if (!signal.aborted) {
        setState(result);
      }
    },
    [ensureReady, locale],
  );

  const reset = useCallback(() => {
    activeRef.current?.abort();
    setState(IDLE);
  }, []);

  return { ...state, start, reset };
}
