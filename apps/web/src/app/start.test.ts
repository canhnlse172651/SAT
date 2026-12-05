import { afterEach, describe, expect, it, vi } from 'vitest';

const calls: string[] = [];
vi.mock('../features/pwa/pwa-init', () => ({ initPwa: () => calls.push('initPwa') }));
vi.mock('../features/session/session-store', () => ({
  useSessionStore: {
    getState: () => ({
      load: () => {
        calls.push('session');
        return Promise.resolve();
      },
    }),
  },
}));

/** 025 + 001: the app's services start before the first screen renders (first boot task). */
describe('startServices', () => {
  afterEach(() => {
    calls.length = 0;
  });

  it('sets up the installable app, then asks who is signed in', async () => {
    const { startServices } = await import('./start');
    startServices();
    expect(calls).toEqual(['initPwa', 'session']);
  });
});
