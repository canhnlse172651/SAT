import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { easeInOut, smoothScrollTo, SMOOTH_SCROLL_MAX_MS } from './smooth-scroll';

describe('smoothScrollTo', () => {
  let now = 0;
  let queue: FrameRequestCallback[] = [];
  const tick = (ms: number) => {
    now += ms;
    const run = queue;
    queue = [];
    run.forEach((cb) => cb(now));
  };
  beforeEach(() => {
    now = 0;
    queue = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => queue.push(cb));
    vi.stubGlobal('cancelAnimationFrame', () => {
      queue = [];
    });
    vi.spyOn(performance, 'now').mockImplementation(() => now);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const makeRoot = () => ({ scrollTop: 0 }) as HTMLElement;

  it('eases from 0 to 1', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeCloseTo(0.5);
    expect(easeInOut(0.25)).toBeLessThan(0.25);
  });

  it('finishes within the cap whatever the distance and lands on the final target', () => {
    const root = makeRoot();
    const done = vi.fn();
    smoothScrollTo(root, () => 50000, done);
    tick(16);
    expect(root.scrollTop).toBeGreaterThan(0);
    expect(root.scrollTop).toBeLessThan(50000);
    tick(SMOOTH_SCROLL_MAX_MS);
    expect(root.scrollTop).toBe(50000);
    expect(done).toHaveBeenCalledWith(true);
    expect(SMOOTH_SCROLL_MAX_MS).toBeLessThanOrEqual(450);
  });

  it('re-measures the target at the end', () => {
    const root = makeRoot();
    let target = 1000;
    smoothScrollTo(root, () => target, vi.fn());
    tick(16);
    target = 1200;
    tick(SMOOTH_SCROLL_MAX_MS);
    expect(root.scrollTop).toBe(1200);
  });

  it('can be cancelled and reports it', () => {
    const root = makeRoot();
    const done = vi.fn();
    const cancel = smoothScrollTo(root, () => 1000, done);
    tick(100);
    const at = root.scrollTop;
    cancel();
    tick(500);
    expect(root.scrollTop).toBe(at);
    expect(done).toHaveBeenCalledWith(false);
  });
});
