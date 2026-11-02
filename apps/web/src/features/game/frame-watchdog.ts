/** AC-12.7: below this frame rate … */
const MIN_FPS = 20;
/** … for this long (running time only) the device is too slow. */
const WINDOW_MS = 5000;

/**
 * 017 AC-12.7: raw frame deltas of the running 3D run; `sample` answers true once the last 5 s of running time averaged
 * under 20 fps. `reset` when the run is not running (pause, 3-2-1), so a pause never counts as a slow frame.
 */
export function createFrameWatchdog() {
  let deltas: number[] = [];
  let total = 0;
  return {
    sample(dt: number): boolean {
      deltas.push(dt);
      total += dt;
      while (deltas.length > 1 && total - (deltas[0] ?? 0) >= WINDOW_MS)
        total -= deltas.shift() ?? 0;
      return total >= WINDOW_MS && (deltas.length * 1000) / total < MIN_FPS;
    },
    reset(): void {
      deltas = [];
      total = 0;
    },
  };
}
