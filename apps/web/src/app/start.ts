import { initPwa } from '../features/pwa/pwa-init';
import { useSessionStore } from '../features/session/session-store';

/**
 * First boot task (before the React tree): 025 installable app — service worker, install prompt capture, launch count —
 * then ask who is signed in while the first screen's code is still downloading (the guards would ask only after it).
 */
export function startServices(): void {
  initPwa();
  void useSessionStore.getState().load();
}
