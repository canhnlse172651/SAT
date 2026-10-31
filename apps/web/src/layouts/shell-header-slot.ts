import { createContext } from 'react';

/** The element of the HV shell header that pages may fill (V26-3); null outside the shell. */
export const ShellHeaderSlot = createContext<HTMLElement | null>(null);
