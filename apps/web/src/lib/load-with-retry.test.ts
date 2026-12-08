import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  importWithRetry,
  pageLoadedByChunkReload,
  reloadedForChunkThisSession,
  resetSharedImportsForTest,
  sharedImport,
} from './load-with-retry';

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

/** V26-99 QA 017 TC-186 / TC-214 / TC-218: the route's prefetch and the page share one retried load per scene. */
describe('sharedImport', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    resetSharedImportsForTest();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('a prefetch and the page share one load (one request per attempt)', async () => {
    const load = vi.fn().mockResolvedValue({ ok: 1 });
    const a = sharedImport('booth-scene', load);
    const b = sharedImport('booth-scene', load);
    expect(a).toBe(b);
    await expect(b).resolves.toEqual({ ok: 1 });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('retries once for everyone: 3 attempts in all, not 3 per caller', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(chunkError())
      .mockRejectedValueOnce(chunkError())
      .mockResolvedValue({ ok: 2 });
    const a = sharedImport('runner-scene', load, { delaysMs: [500, 1500] });
    const b = sharedImport('runner-scene', load, { delaysMs: [500, 1500] });
    await vi.advanceTimersByTimeAsync(2000);
    await expect(a).resolves.toEqual({ ok: 2 });
    await expect(b).resolves.toEqual({ ok: 2 });
    expect(load).toHaveBeenCalledTimes(3);
  });

  it('forgets a failed load so a later visit tries again', async () => {
    sessionStorage.setItem('sat.chunkReload', '1');
    const load = vi.fn().mockRejectedValue(chunkError());
    const first = sharedImport('city-scene', load, { delaysMs: [] });
    await expect(first).rejects.toThrow(/dynamically imported module/);
    const second = sharedImport('city-scene', load, { delaysMs: [] });
    expect(second).not.toBe(first);
    await expect(second).rejects.toThrow();
    expect(load).toHaveBeenCalledTimes(2);
  });
});

describe('chunk reload marks', () => {
  beforeEach(() => sessionStorage.clear());

  it('knows when this tab has reloaded for a chunk', () => {
    expect(reloadedForChunkThisSession()).toBe(false);
    sessionStorage.setItem('sat.chunkReload', String(Date.now()));
    expect(reloadedForChunkThisSession()).toBe(true);
  });

  it('this page load came from a chunk reload only when the mark was set just before it started', () => {
    expect(pageLoadedByChunkReload()).toBe(false);
    sessionStorage.setItem('sat.chunkReload', String(performance.timeOrigin - 1000));
    expect(pageLoadedByChunkReload()).toBe(true);
    sessionStorage.setItem('sat.chunkReload', String(performance.timeOrigin - 60_000));
    expect(pageLoadedByChunkReload()).toBe(false);
  });
});
