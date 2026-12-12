import { useToastStore } from '../toast/toast-store';
import { reportAppEvent } from './app-events';
import { INSTALLED_MESSAGE } from './install';
import { type BeforeInstallPromptEvent, usePwaStore } from './pwa-store';
import { isStandalone } from './standalone';

/**
 * 025 start-up, called once from main.tsx before the first screen renders: registers the navigation-only service worker
 * (public/sw.js — REQ-5, REQ-6, REQ-7), keeps the browser's install offer (REQ-2, REQ-3) and counts the launch (NFR-8).
 */
export function initPwa(): void {
  reportAppEvent({ kind: 'launch', mode: isStandalone() ? 'standalone' : 'browser' });
  captureInstallOffer();
  openExternalLinksOutside();
  registerServiceWorker();
}

/**
 * AC-8.6: inside the installed app a link to another site opens outside the app window (browser / OS viewer) and SAT
 * stays on its screen. In a browser tab nothing changes.
 */
function openExternalLinksOutside(): void {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || !isStandalone()) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download')) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin === window.location.origin || !/^https?:$/.test(url.protocol)) return;
    event.preventDefault();
    window.open(url.href, '_blank', 'noopener,noreferrer');
  });
}

/** Keep the browser's install offer for the "Cài ứng dụng" button instead of the browser's own mini bar (REQ-2). */
function captureInstallOffer(): void {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    usePwaStore.getState().offer(event as BeforeInstallPromptEvent);
  });
  // AC-3.2: the browser reports SAT installed (from the button or its own menu) → no more button, a short notice.
  window.addEventListener('appinstalled', () => {
    usePwaStore.getState().withdraw();
    useToastStore.getState().push(INSTALLED_MESSAGE, 'success');
  });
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
