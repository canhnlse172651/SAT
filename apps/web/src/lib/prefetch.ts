/**
 * V26-99 P1-6: downloads the chunks of a screen the HV is likely to open next (the Giải trí map, its 3D scene and
 * `three`) before it is opened, with low priority: when the browser is idle, once per page, never on a data-saver or
 * 2g / slow-2g connection. A failed download is ignored — the screen loads (and retries) its chunks itself.
 */
interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export interface PrefetchOptions {
  /** Load at once instead of waiting for an idle moment (the user is about to open the screen). */
  now?: boolean;
  /** Injected for tests. */
  navigator?: Navigator;
}

const started = new Set<string>();

export function prefetchAllowed(nav: Navigator | undefined = globalThis.navigator): boolean {
  const connection = (nav as (Navigator & { connection?: NetworkInformationLike }) | undefined)
    ?.connection;
  if (!connection) return true;
  if (connection.saveData) return false;
  return connection.effectiveType !== '2g' && connection.effectiveType !== 'slow-2g';
}

function whenIdle(run: () => void): void {
  const idle = (
    globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
  ).requestIdleCallback;
  if (idle) idle(run, { timeout: 3000 });
  else setTimeout(run, 200);
}

export function prefetchOnce(
  key: string,
  load: () => Promise<unknown>,
  options: PrefetchOptions = {},
): void {
  if (started.has(key) || !prefetchAllowed(options.navigator)) return;
  started.add(key);
  const run = () => {
    load().catch(() => undefined);
  };
  if (options.now) run();
  else whenIdle(run);
}

export function resetPrefetchForTests(): void {
  started.clear();
}
