/**
 * Reconnection timing of the live streams of S26 (020 city) and S32 (024 hall) — perf plan P3-5 (R15).
 *
 * Exponential backoff 1 s → 2 s → 3 s with ±30 % jitter, so many devices that lost the same server do not come back in
 * the same second; at most 4 s between a failed attempt and the next, so attempts start at least once every 5 s
 * (020 AC-9.2) even with the time a failing attempt takes. After a minute online the next loss starts again from 1 s.
 */
export const RETRY_BASE_MS = 1000;
export const RETRY_MAX_MS = 4000;
/** A link that stayed up this long counts as healthy: its next loss starts the backoff from the beginning. */
export const HEALTHY_MS = 60_000;
const JITTER = 0.3;

/** Delay before retry number `attempt` (0 = the first retry after a loss). */
export function retryDelay(attempt: number, random: () => number = Math.random): number {
  const base = Math.min(RETRY_BASE_MS * 2 ** Math.min(attempt, 8), RETRY_MAX_MS - 1000);
  const jittered = base * (1 - JITTER + 2 * JITTER * random());
  return Math.round(Math.min(RETRY_MAX_MS, Math.max(250, jittered)));
}

/** The page is in the background (another app, a locked screen, another tab). */
export const pageHidden = (): boolean =>
  typeof document !== 'undefined' && document.visibilityState === 'hidden';

/** The browser knows it has no network (false when it cannot tell). */
export const browserOffline = (): boolean =>
  typeof navigator !== 'undefined' && navigator.onLine === false;
