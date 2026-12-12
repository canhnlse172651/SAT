import { create } from 'zustand';

/** Chrome / Edge / Samsung Internet's install offer (not in the DOM typings). */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform?: string }>;
}

interface PwaState {
  /** The browser's current install offer; null when it does not (or no longer) allow installing SAT (025 AC-2.4). */
  prompt: BeforeInstallPromptEvent | null;
  /** iPhone / iPad guide "Cài SAT lên màn hình chính" (REQ-4). */
  guideOpen: boolean;
  offer: (event: BeforeInstallPromptEvent) => void;
  /** The browser reported SAT installed, or the offer is used up. */
  withdraw: () => void;
  openGuide: () => void;
  closeGuide: () => void;
}

export const usePwaStore = create<PwaState>()((set) => ({
  prompt: null,
  guideOpen: false,
  offer: (prompt) => set({ prompt }),
  withdraw: () => set({ prompt: null }),
  openGuide: () => set({ guideOpen: true }),
  closeGuide: () => set({ guideOpen: false }),
}));
