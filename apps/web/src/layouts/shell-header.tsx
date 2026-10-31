import { useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ShellHeaderSlot } from './shell-header-slot';

/** Shows its children in the HV shell header after the screen name (e.g. S08 exam name and countdown), in place otherwise. */
export function ShellHeaderExtra({ children }: { children: ReactNode }) {
  const slot = useContext(ShellHeaderSlot);
  return slot ? createPortal(children, slot) : <>{children}</>;
}
