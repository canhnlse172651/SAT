import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetPrefetchForTests } from '../lib/prefetch';
import { prefetchScreen } from './screen-pages';

/**
 * Perf plan 5: the chibi walking to a door on S26 is the moment to fetch the screen behind it (S31, S32, S24, S28, S27) —
 * its page chunk and, through the route loader, its 3D scene — so the screen opens without waiting for the network.
 */
describe('prefetchScreen', () => {
  afterEach(() => resetPrefetchForTests());

  it('starts the screen page loader at once, once per page', () => {
    const load = vi.fn(() => Promise.resolve(() => null));
    prefetchScreen('S31', { pages: { S31: load } });
    prefetchScreen('S31', { pages: { S31: load } });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('ignores a screen without a built page', () => {
    expect(() => prefetchScreen('S99', { pages: {} })).not.toThrow();
  });

  it('never prefetches on a data-saver connection', () => {
    const load = vi.fn(() => Promise.resolve(() => null));
    const navigator = { connection: { saveData: true } } as unknown as Navigator;
    prefetchScreen('S32', { pages: { S32: load }, navigator });
    expect(load).not.toHaveBeenCalled();
  });

  it('ignores a failed download (the screen loads and retries itself)', async () => {
    const load = vi.fn(() => Promise.reject(new Error('offline')));
    prefetchScreen('S24', { pages: { S24: load } });
    await Promise.resolve();
    expect(load).toHaveBeenCalledTimes(1);
  });
});
