import { useCallback, useSyncExternalStore } from 'react';

/** Wide layouts (S03 table of contents as a sidebar, 004 AC-14.10); below it the "Mục lục" button and sheet (AC-14.11). */
export const WIDE_QUERY = '(min-width: 1024px)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const media = (query: string): MediaQueryList | null =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(query)
    : null;

/** Whether a CSS media query matches now; re-renders when it starts or stops matching. False where unsupported. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = media(query);
      list?.addEventListener('change', onChange);
      return () => list?.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => media(query)?.matches ?? false,
    () => false,
  );
}

/** The user asked the device / browser for less motion (004 AC-14.15): no animated scrolling or sheets. */
export const usePrefersReducedMotion = () => useMediaQuery(REDUCED_MOTION_QUERY);

/** The same check outside React (event handlers). */
export const prefersReducedMotion = () => media(REDUCED_MOTION_QUERY)?.matches ?? false;
