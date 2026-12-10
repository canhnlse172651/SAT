import { describe, expect, it, vi } from 'vitest';
import { startScreenAtBoot } from './boot-screen';

/**
 * 019 NFR-1 (2026-12-10): the app opened at the address of a heavy screen (S26 — a reload, a link, the installed app)
 * starts that screen's own loading at once, before the session, the router and React, instead of after them.
 */
describe('startScreenAtBoot', () => {
  const never = () => false;

  it('starts the loader of the screen the app was opened at, once', () => {
    const s26 = vi.fn(() => Promise.resolve());
    startScreenAtBoot('/giai-tri', { loaders: { S26: s26 }, reloaded: never });
    expect(s26).toHaveBeenCalledTimes(1);
  });

  it('matches the address with a trailing slash', () => {
    const s26 = vi.fn(() => Promise.resolve());
    startScreenAtBoot('/giai-tri/', { loaders: { S26: s26 }, reloaded: never });
    expect(s26).toHaveBeenCalledTimes(1);
  });

  it('does nothing at another screen, a deeper address or an unknown one', () => {
    const s26 = vi.fn(() => Promise.resolve());
    for (const path of ['/hv', '/giai-tri/nha-hang', '/khong-co', '/'])
      startScreenAtBoot(path, { loaders: { S26: s26 }, reloaded: never });
    expect(s26).not.toHaveBeenCalled();
  });

  it('leaves the loading to the screen after a chunk reload in this tab (the network is unreliable)', () => {
    const s26 = vi.fn(() => Promise.resolve());
    startScreenAtBoot('/giai-tri', { loaders: { S26: s26 }, reloaded: () => true });
    expect(s26).not.toHaveBeenCalled();
  });

  it('ignores a failed load (the screen loads and retries its files itself)', async () => {
    const s26 = vi.fn(() => Promise.reject(new Error('offline')));
    expect(() =>
      startScreenAtBoot('/giai-tri', { loaders: { S26: s26 }, reloaded: never }),
    ).not.toThrow();
    await Promise.resolve();
    expect(s26).toHaveBeenCalledTimes(1);
  });
});
