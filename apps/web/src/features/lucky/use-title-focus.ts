import { useEffect, useRef } from 'react';

/**
 * AC-16.3: a box takes the focus on its title. The kit dialog focuses its first control when it mounts (its effect runs
 * after its children's), so the title is focused on the next frame; Esc, the focus trap and the focus return stay the
 * kit's.
 */
export function useTitleFocus<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const title = ref.current
        ?.closest('[role="dialog"],[role="alertdialog"]')
        ?.querySelector('h2');
      if (!(title instanceof HTMLElement)) return;
      title.tabIndex = -1;
      title.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return ref;
}
