import { isChunkLoadError } from './chunk-error';

/** sessionStorage key: when this tab last reloaded because a 3D chunk could not be fetched. */
const RELOAD_KEY = 'sat.chunkReload';

export interface ImportRetryOptions {
  /** Pauses before each retry (default 0,5 s then 1,5 s — 2 retries). */
  delaysMs?: readonly number[];
  /** Reloads the page (injected for tests). */
  reload?: () => void;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function reloadedThisSession(): boolean {
  try {
    return sessionStorage.getItem(RELOAD_KEY) !== null;
  } catch {
    return true; // no storage: never risk a reload loop
  }
}

function markReload(): void {
  try {
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // ignore — reloadedThisSession() already answers true without storage
  }
}

/**
 * V26-99 P3-2: loads a lazily imported chunk (a 3D scene, `three`) and survives a weak network or a new release:
 * a chunk failure is retried with growing pauses; if it still fails, the page reloads once per tab session (a release
 * replaced the file, so the page's own chunk names are stale) and the returned promise never settles (the page is
 * going away). A second failure in the same session — or a bug inside the module — rejects, and the caller shows the
 * "Không tải được hình 3D" screen.
 */
export async function importWithRetry<T>(
  load: () => Promise<T>,
  options: ImportRetryOptions = {},
): Promise<T> {
  const delays = options.delaysMs ?? [500, 1500];
  const reload = options.reload ?? (() => window.location.reload());
  let last: unknown;
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      return await load();
    } catch (err) {
      if (!isChunkLoadError(err)) throw err;
      last = err;
      const pause = delays[attempt];
      if (pause !== undefined) await wait(pause);
    }
  }
  if (!reloadedThisSession()) {
    markReload();
    reload();
    return new Promise<T>(() => undefined);
  }
  throw last;
}

/** True once this tab has reloaded because a chunk could not be fetched (the network is unreliable: skip prefetches). */
export function reloadedForChunkThisSession(): boolean {
  return reloadedThisSession();
}

/** True when the current page load is the reload `importWithRetry` started (marked at most 15 s before it began). */
export function pageLoadedByChunkReload(): boolean {
  try {
    const mark = Number(sessionStorage.getItem(RELOAD_KEY));
    if (!mark) return false;
    const start = performance.timeOrigin;
    return mark <= start + 1000 && start - mark <= 15_000;
  } catch {
    return false;
  }
}

const shared = new Map<string, Promise<unknown>>();

/**
 * One `importWithRetry` per key for the whole page: the route's prefetch and the page that renders the scene share the
 * same attempts (0 s, 0,5 s, 1,5 s — never extra requests of their own). A failed load is forgotten, so a later visit
 * starts again.
 */
export function sharedImport<T>(
  key: string,
  load: () => Promise<T>,
  options?: ImportRetryOptions,
): Promise<T> {
  const known = shared.get(key) as Promise<T> | undefined;
  if (known) return known;
  const p = importWithRetry(load, options);
  shared.set(key, p);
  p.catch(() => {
    if (shared.get(key) === p) shared.delete(key);
  });
  return p;
}

export function resetSharedImportsForTest(): void {
  shared.clear();
}
