import { createContext, useContext, useEffect } from 'react';

/** Switches the HV shell to focus mode (V26-4); a no-op outside the shell. */
export const ShellFocus = createContext<(on: boolean) => void>(() => {});

/**
 * While `active`, the HV shell shows only the page — no header, sidebar or tab bar (006 AC-9.6, the exam "chế độ thi").
 * The page then draws its own bars and its own way out.
 */
export function useShellFocus(active: boolean) {
  const setFocus = useContext(ShellFocus);
  useEffect(() => {
    setFocus(active);
    return () => setFocus(false);
  }, [setFocus, active]);
}
