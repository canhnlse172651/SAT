import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { importWithRetry } from './load-with-retry';

/** V26-99 P3-2: a lazily loaded 3D chunk is retried before the 3D error screen; a stale chunk reloads the page once. */
const chunkError = () =>
  new TypeError('Failed to fetch dynamically imported module: /assets/city-scene-abc.js');

describe('importWithRetry', () => {
  let reload: ReturnType<typeof vi.fn<() => void>>;
  beforeEach(() => {
    vi.useFakeTimers();
    reload = vi.fn<() => void>();
    sessionStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the module at once when it loads', async () => {
    const load = vi.fn().mockResolvedValue({ ok: 1 });
    await expect(importWithRetry(load, { reload })).resolves.toEqual({ ok: 1 });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('retries a failed chunk twice with growing pauses, then succeeds', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(chunkError())
      .mockRejectedValueOnce(chunkError())
      .mockResolvedValue({ ok: 2 });
    const p = importWithRetry(load, { reload, delaysMs: [500, 1500] });
    await vi.advanceTimersByTimeAsync(499);
    expect(load).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(load).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1500);
    await expect(p).resolves.toEqual({ ok: 2 });
    expect(load).toHaveBeenCalledTimes(3);
    expect(reload).not.toHaveBeenCalled();
  });

  it('after the retries, reloads the page once (a release replaced the chunk) and keeps waiting', async () => {
    const load = vi.fn().mockRejectedValue(chunkError());
    const p = importWithRetry(load, { reload, delaysMs: [10, 10] });
    let settled = false;
    void p.then(
      () => (settled = true),
      () => (settled = true),
    );
    await vi.advanceTimersByTimeAsync(50);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(settled).toBe(false);
  });

  it('never reloads twice in one tab session: the second time it fails for the error screen', async () => {
    sessionStorage.setItem('sat.chunkReload', String(Date.now()));
    const load = vi.fn().mockRejectedValue(chunkError());
    const p = importWithRetry(load, { reload, delaysMs: [10, 10] });
    const done = expect(p).rejects.toThrow(/dynamically imported module/);
    await vi.advanceTimersByTimeAsync(50);
    await done;
    expect(reload).not.toHaveBeenCalled();
  });

  it('does not retry a bug inside the module (not a chunk failure)', async () => {
    const load = vi.fn().mockRejectedValue(new Error('boom'));
    await expect(importWithRetry(load, { reload })).rejects.toThrow('boom');
    expect(load).toHaveBeenCalledTimes(1);
  });
});
