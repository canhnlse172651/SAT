/** Messages browsers give when a lazily imported screen's code cannot be downloaded (Chrome, Firefox, Safari, Vite). */
const CHUNK_FAILURES = [
  /Failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /Importing a module script failed/i,
  /Unable to preload CSS/i,
];

/**
 * A screen's code could not be loaded — no network, or the file is gone because a new release replaced it (025 AC-5.6,
 * AC-7.3) — as opposed to a bug in the screen itself.
 */
export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (error.name === 'ChunkLoadError') return true;
  return CHUNK_FAILURES.some((pattern) => pattern.test(error.message));
}
