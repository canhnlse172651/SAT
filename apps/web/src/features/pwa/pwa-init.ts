import { reportAppEvent } from './app-events';
import { isStandalone } from './standalone';

/**
 * 025 start-up, called once from main.tsx before the first screen renders: registers the navigation-only service worker
 * (public/sw.js — REQ-5, REQ-6, REQ-7) and counts the launch (NFR-8).
 */
export function initPwa(): void {
  reportAppEvent({ kind: 'launch', mode: isStandalone() ? 'standalone' : 'browser' });
  registerServiceWorker();
}

function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return;
  const register = () => {
    // updateViaCache 'none': the browser always asks the server for sw.js, so a new worker is found on the next launch.
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .catch((error: unknown) => console.warn('Service worker registration failed', error));
  };
  // After the first screen's own downloads, so registering never slows the launch (NFR-4).
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
