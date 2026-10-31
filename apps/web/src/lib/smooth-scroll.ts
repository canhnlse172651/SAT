/** Longest a programmatic smooth scroll may take, whatever the distance (NFR-1 of 004). */
export const SMOOTH_SCROLL_MAX_MS = 400;

export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * Animates `root.scrollTop` to `target()` in at most `SMOOTH_SCROLL_MAX_MS` (ease-in-out). The target is re-read on every
 * frame, so the animation lands exactly where the element is at the end even if lazy media moved it.
 * `done(true)` when it landed, `done(false)` when cancelled. Returns the cancel function.
 */
export function smoothScrollTo(
  root: HTMLElement,
  target: () => number | null,
  done: (completed: boolean) => void,
): () => void {
  const from = root.scrollTop;
  const start = performance.now();
  let frame = 0;
  let finished = false;
  const finish = (completed: boolean) => {
    if (finished) return;
    finished = true;
    if (frame) cancelAnimationFrame(frame);
    done(completed);
  };
  const step = (time: number) => {
    const to = target();
    if (to === null) return finish(false);
    const t = Math.min(1, Math.max(0, (time - start) / SMOOTH_SCROLL_MAX_MS));
    root.scrollTop = t >= 1 ? to : from + (to - from) * easeInOut(t);
    if (t >= 1) finish(true);
    else frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => finish(false);
}
