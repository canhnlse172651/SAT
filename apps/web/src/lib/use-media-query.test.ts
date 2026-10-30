import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  REDUCED_MOTION_QUERY,
  WIDE_QUERY,
  prefersReducedMotion,
  useMediaQuery,
  usePrefersReducedMotion,
} from './use-media-query';

/** A controllable `matchMedia`: `set(query, matches)` flips a query and notifies its listeners. */
function stubMatchMedia(initial: Record<string, boolean>) {
  const state = { ...initial };
  const listeners = new Map<string, Set<() => void>>();
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return state[query] ?? false;
    },
    media: query,
    addEventListener: (_: string, fn: () => void) => {
      if (!listeners.has(query)) listeners.set(query, new Set());
      listeners.get(query)?.add(fn);
    },
    removeEventListener: (_: string, fn: () => void) => listeners.get(query)?.delete(fn),
  }));
  return {
    set(query: string, matches: boolean) {
      state[query] = matches;
      listeners.get(query)?.forEach((fn) => fn());
    },
    count: (query: string) => listeners.get(query)?.size ?? 0,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useMediaQuery', () => {
  it('[004:AC-14.10] [004:AC-14.11] follows the 1024 px threshold as the window crosses it', () => {
    const mm = stubMatchMedia({ [WIDE_QUERY]: true });
    const { result } = renderHook(() => useMediaQuery(WIDE_QUERY));
    expect(result.current).toBe(true);
    act(() => mm.set(WIDE_QUERY, false));
    expect(result.current).toBe(false);
  });

  it('stops listening when unmounted', () => {
    const mm = stubMatchMedia({});
    const { unmount } = renderHook(() => useMediaQuery(WIDE_QUERY));
    expect(mm.count(WIDE_QUERY)).toBe(1);
    unmount();
    expect(mm.count(WIDE_QUERY)).toBe(0);
  });

  it('is false where matchMedia does not exist', () => {
    vi.stubGlobal('matchMedia', undefined);
    const { result } = renderHook(() => useMediaQuery(WIDE_QUERY));
    expect(result.current).toBe(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it('[004:AC-14.15] reports the reduced-motion preference', () => {
    stubMatchMedia({ [REDUCED_MOTION_QUERY]: true });
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(true);
    expect(prefersReducedMotion()).toBe(true);
  });
});
