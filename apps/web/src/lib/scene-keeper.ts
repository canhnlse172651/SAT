/**
 * V26-99 P1-1 (ADR-0014): keeps a costly resource — the S26 3D map — alive while the user is on screens that return to it
 * (the Giải trí visit), so coming back does not rebuild it. The owner parks the value when its page unmounts and takes
 * it back when the page mounts again. A parked value is disposed when the route leaves the places its owner named
 * (`noteRoute`, called by the root layout on every navigation) or when the page stays hidden for `hiddenMs` (an app sent
 * to the background frees its GPU memory). Nothing here knows about 3D.
 */
export interface Keepable {
  dispose(): void;
}

export interface ParkOptions {
  /** Whether the value is still worth keeping at this route (pathname). */
  keep: (path: string) => boolean;
  /** Disposed after the page has stayed hidden this long (default 60 s). */
  hiddenMs?: number;
}

interface Entry {
  value: Keepable;
  keep: (path: string) => boolean;
  hiddenMs: number;
}

const DEFAULT_HIDDEN_MS = 60_000;
const parked = new Map<string, Entry>();
let hiddenTimer = 0;
let listening = false;

function drop(key: string): void {
  const entry = parked.get(key);
  if (!entry) return;
  parked.delete(key);
  try {
    entry.value.dispose();
  } catch (err) {
    // a resource that fails to free itself must not break navigation
    console.error('scene-keeper: dispose failed', err);
  }
  if (!parked.size) stopListening();
}

function onVisibility(): void {
  window.clearTimeout(hiddenTimer);
  hiddenTimer = 0;
  if (document.visibilityState !== 'hidden' || !parked.size) return;
  const ms = Math.min(...[...parked.values()].map((e) => e.hiddenMs));
  hiddenTimer = window.setTimeout(() => {
    hiddenTimer = 0;
    for (const key of [...parked.keys()]) drop(key);
  }, ms);
}

function startListening(): void {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  document.addEventListener('visibilitychange', onVisibility);
}

function stopListening(): void {
  if (!listening) return;
  listening = false;
  window.clearTimeout(hiddenTimer);
  hiddenTimer = 0;
  document.removeEventListener('visibilitychange', onVisibility);
}

/** Parks `value` under `key` (a value already parked there is disposed). */
export function park(key: string, value: Keepable, options: ParkOptions): void {
  if (parked.get(key)?.value !== value) drop(key);
  parked.set(key, {
    value,
    keep: options.keep,
    hiddenMs: options.hiddenMs ?? DEFAULT_HIDDEN_MS,
  });
  startListening();
  // parked while the page is already hidden: the delay starts now
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') onVisibility();
}

/** Takes the value parked under `key` back (it is no longer the keeper's to dispose), or null. */
export function take<T extends Keepable>(key: string): T | null {
  const entry = parked.get(key);
  if (!entry) return null;
  parked.delete(key);
  if (!parked.size) stopListening();
  return entry.value as T;
}

/** The route changed: every parked value that is not kept at `path` is disposed. */
export function noteRoute(path: string): void {
  for (const [key, entry] of [...parked]) if (!entry.keep(path)) drop(key);
}

/** Disposes everything parked (tests, sign-out). */
export function releaseParked(): void {
  for (const key of [...parked.keys()]) drop(key);
}
