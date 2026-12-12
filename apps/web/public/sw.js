/*
 * SAT service worker (025, spec specs/025-pwa-install/spec.md). Hand-written, no library (decision 2026-12-04).
 *
 * It answers ONLY page navigations of this origin outside /api: network first — the SPA index.html is `no-cache`, so every
 * launch with network runs the current release (REQ-7) — and, when the network fails or gives no answer within 10 s, the
 * cached offline page at the same address (REQ-5); plus the offline page's own few files (SHELL). Everything else (the
 * app's scripts, styles, images, /api, the city stream, files) is never touched here and keeps the browser's normal behaviour: no data of the server is ever stored by this worker
 * (REQ-6), no 3D / PDF chunk is ever downloaded ahead of time (AC-6.6).
 */
const CACHE = 'sat-shell-v1';
const OFFLINE_PAGE = '/offline.html';
/** Program files kept on the device: the offline page and its icon (NFR-2: far below 1 MB). */
const SHELL = [OFFLINE_PAGE, '/offline.css', '/offline.js', '/icons/icon-192.png'];
const NAVIGATION_TIMEOUT_MS = 10_000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  // Files of older versions go as soon as this version runs (NFR-2).
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return;
    event.respondWith(navigate(request));
    return;
  }
  // The offline page's own style, script and logo: network first so they stay current, the cached copy without network.
  if (SHELL.includes(url.pathname) && url.search === '') {
    event.respondWith(fetch(request).catch(() => cachedOrError(url.pathname)));
  }
});

async function navigate(request) {
  // A navigation request cannot be re-created with an AbortSignal, so the 10 s limit races the fetch (AC-5.2).
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), NAVIGATION_TIMEOUT_MS);
  });
  try {
    return await Promise.race([fetch(request), timeout]);
  } catch {
    return cachedOrError(OFFLINE_PAGE);
  } finally {
    clearTimeout(timer);
  }
}

async function cachedOrError(path) {
  const cached = await caches.match(path, { cacheName: CACHE });
  // The OS may have cleared the cache (NFR-9): then the browser's own error page is all that is left.
  return cached ?? Response.error();
}
