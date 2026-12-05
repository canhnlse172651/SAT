import { afterEach, describe, expect, it, vi } from 'vitest';
import { yieldToMain } from './yield-to-main';

/** V26-99 P1-2: long builds are cut into slices that give the main thread back between them. */
describe('yieldToMain', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('uses scheduler.yield when the browser has it', async () => {
    const y = vi.fn(() => Promise.resolve());
    vi.stubGlobal('scheduler', { yield: y });
    await yieldToMain();
    expect(y).toHaveBeenCalledTimes(1);
  });

  it('resolves in a later task without scheduler.yield', async () => {
    vi.stubGlobal('scheduler', undefined);
    let after = false;
    const p = yieldToMain().then(() => {
      after = true;
    });
    // not in the same task (a microtask would not let the browser paint or handle input)
    await Promise.resolve();
    expect(after).toBe(false);
    await p;
    expect(after).toBe(true);
  });
});
