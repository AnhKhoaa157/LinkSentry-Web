import { useEffect, useRef } from 'react';

/** Scrolls an element into view each time `shown` changes to something: on a phone it starts below the fold. */
export function useReveal<T extends HTMLElement>(shown: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (shown) {
      ref.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [shown]);
  return ref;
}
