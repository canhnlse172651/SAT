import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { noteRoute, park, releaseParked, take } from './scene-keeper';

/** V26-99 P1-1 (ADR-0014): the S26 map is parked while a child screen of the Giải trí visit shows, then taken back. */
const keepGiaiTri = (path: string) => path.startsWith('/giai-tri');

function setHidden(hidden: boolean) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => (hidden ? 'hidden' : 'visible'),
  });
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('scene keeper', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    releaseParked();
    setHidden(false);
    vi.useRealTimers();
  });

  it('gives a parked value back once, without disposing it', () => {
    const value = { dispose: vi.fn() };
    park('map', value, { keep: keepGiaiTri });
    expect(take('map')).toBe(value);
    expect(take('map')).toBeNull();
    expect(value.dispose).not.toHaveBeenCalled();
  });

  it('keeps the value while the route stays inside the visit', () => {
    const value = { dispose: vi.fn() };
    park('map', value, { keep: keepGiaiTri });
    noteRoute('/giai-tri/nha-hang');
    noteRoute('/giai-tri/chua');
    expect(value.dispose).not.toHaveBeenCalled();
    expect(take('map')).toBe(value);
  });

  it('disposes the value when the route leaves the visit', () => {
    const value = { dispose: vi.fn() };
    park('map', value, { keep: keepGiaiTri });
    noteRoute('/lop-hoc');
    expect(value.dispose).toHaveBeenCalledTimes(1);
    expect(take('map')).toBeNull();
  });

  it('disposes a value replaced under the same key', () => {
    const first = { dispose: vi.fn() };
    const second = { dispose: vi.fn() };
    park('map', first, { keep: keepGiaiTri });
    park('map', second, { keep: keepGiaiTri });
    expect(first.dispose).toHaveBeenCalledTimes(1);
    expect(take('map')).toBe(second);
  });

  it('disposes a parked value after the page stayed hidden for long', () => {
    const value = { dispose: vi.fn() };
    park('map', value, { keep: keepGiaiTri, hiddenMs: 1000 });
    setHidden(true);
    vi.advanceTimersByTime(999);
    expect(value.dispose).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(value.dispose).toHaveBeenCalledTimes(1);
    expect(take('map')).toBeNull();
  });

  it('keeps the value when the page comes back before the delay', () => {
    const value = { dispose: vi.fn() };
    park('map', value, { keep: keepGiaiTri, hiddenMs: 1000 });
    setHidden(true);
    vi.advanceTimersByTime(500);
    setHidden(false);
    vi.advanceTimersByTime(5000);
    expect(value.dispose).not.toHaveBeenCalled();
    expect(take('map')).toBe(value);
  });

  it('survives a dispose that throws', () => {
    const value = {
      dispose: vi.fn(() => {
        throw new Error('gone');
      }),
    };
    park('map', value, { keep: keepGiaiTri });
    expect(() => noteRoute('/')).not.toThrow();
    expect(take('map')).toBeNull();
  });
});
