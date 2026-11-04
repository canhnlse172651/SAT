import { useEffect, useRef } from 'react';

/** NFR-7: when the panel or the question changes (`key`), focus moves to its heading or question bar. */
export function usePanelFocus<T extends HTMLElement>(key: string) {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, [key]);
  return ref;
}
