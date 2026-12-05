import { afterEach, describe, expect, it, vi } from 'vitest';
import { prefetchAllowed, prefetchOnce, resetPrefetchForTests } from './prefetch';

const nav = (connection?: { saveData?: boolean; effectiveType?: string }) =>
  ({ connection }) as unknown as Navigator;

describe('prefetchAllowed (V26-99 P1-6)', () => {
  it('allows prefetching on a normal connection or when the browser does not tell', () => {
    expect(prefetchAllowed(nav())).toBe(true);
    expect(prefetchAllowed(nav({ effectiveType: '4g' }))).toBe(true);
    expect(prefetchAllowed(nav({ effectiveType: '3g', saveData: false }))).toBe(true);
  });

  it('never prefetches with data saver on or on a 2g / slow-2g connection', () => {
    expect(prefetchAllowed(nav({ saveData: true, effectiveType: '4g' }))).toBe(false);
    expect(prefetchAllowed(nav({ effectiveType: '2g' }))).toBe(false);
    expect(prefetchAllowed(nav({ effectiveType: 'slow-2g' }))).toBe(false);
  });
});

describe('prefetchOnce (V26-99 P1-6)', () => {
  afterEach(() => {
    resetPrefetchForTests();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('loads once per key, when the browser is idle, and ignores a failed download', async () => {
    vi.useFakeTimers();
    const load = vi.fn(() => Promise.reject(new Error('offline')));
    prefetchOnce('S26', load, { navigator: nav() });
    prefetchOnce('S26', load, { navigator: nav() });
    expect(load).not.toHaveBeenCalled();
    await vi.runAllTimersAsync();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('uses requestIdleCallback when the browser has it', () => {
    const idle = vi.fn((cb: () => void) => {
      cb();
      return 1;
    });
    vi.stubGlobal('requestIdleCallback', idle);
    const load = vi.fn(() => Promise.resolve());
    prefetchOnce('S31', load, { navigator: nav() });
    expect(idle).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('loads at once when asked (the user is about to open the screen)', () => {
    const load = vi.fn(() => Promise.resolve());
    prefetchOnce('S24', load, { navigator: nav(), now: true });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('does nothing on a save-data or slow connection', async () => {
    vi.useFakeTimers();
    const load = vi.fn(() => Promise.resolve());
    prefetchOnce('S26', load, { navigator: nav({ saveData: true }), now: true });
    prefetchOnce('S26', load, { navigator: nav({ effectiveType: 'slow-2g' }) });
    await vi.runAllTimersAsync();
    expect(load).not.toHaveBeenCalled();
  });
});
