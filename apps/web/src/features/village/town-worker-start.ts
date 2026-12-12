/**
 * 019 NFR-1 (2026-12-10): the town's worker started at the very start of the app when it opens at S26 — no imports, so
 * nothing waits for other chunks. Its script is fetched at high priority (a worker's own request is the page's lowest
 * and waited behind the 3D chunks on a phone network; the worker's request joins this download or the HTTP cache) and
 * evaluated by the worker while the page, the scene and `three` still download. `town-prefetch.ts` hands it the job.
 */
import townWorkerUrl from './town.worker.ts?worker&url';

/** An early worker nobody took is ended after this long (the HV left S26, or the app went elsewhere). */
const UNUSED_MS = 60_000;

let early: Worker | null = null;
let unusedTimer: ReturnType<typeof setTimeout> | null = null;

/** A new worker running the town build script, or null without workers (the scene then builds the town itself). */
export function newTownWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  try {
    return new Worker(townWorkerUrl, { type: 'module' });
  } catch {
    return null;
  }
}

/**
 * Fetches the worker's script at high priority and starts a worker with it (once per page). Resolves once the script is
 * downloaded (or failed — the worker then fetches it itself).
 */
export async function startTownWorkerEarly(): Promise<void> {
  if (early || typeof fetch !== 'function') return;
  const script = fetch(townWorkerUrl, { priority: 'high', credentials: 'same-origin' })
    .then((res) => res.arrayBuffer())
    .catch(() => undefined);
  early = newTownWorker();
  if (early) {
    unusedTimer = setTimeout(() => {
      early?.terminate();
      early = null;
    }, UNUSED_MS);
  }
  await script;
}

/** The early worker, handed over once (null when none was started or it was taken). */
export function takeEarlyTownWorker(): Worker | null {
  const w = early;
  early = null;
  if (unusedTimer) clearTimeout(unusedTimer);
  unusedTimer = null;
  return w;
}
