import { afterEach, describe, expect, it, vi } from 'vitest';
import { qaHooksEnabled, resetQaHooksForTest } from './qa-hooks';

/** V26-99: the `data-*` QA hooks of the 3D screens cost CPU every frame — only automation and `?qa=1` get them. */
describe('qaHooksEnabled', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    resetQaHooksForTest();
  });

  it('is on under browser automation (Playwright sets navigator.webdriver)', () => {
    vi.stubEnv('MODE', 'production');
    vi.stubGlobal('navigator', { webdriver: true });
    expect(qaHooksEnabled()).toBe(true);
  });

  it('is on with ?qa=1 in the address', () => {
    vi.stubEnv('MODE', 'production');
    vi.stubGlobal('navigator', { webdriver: false });
    vi.stubGlobal('location', { search: '?qa=1' });
    expect(qaHooksEnabled()).toBe(true);
  });

  it('is off for a real user of the production build', () => {
    vi.stubEnv('MODE', 'production');
    vi.stubGlobal('navigator', { webdriver: false });
    vi.stubGlobal('location', { search: '?x=2' });
    expect(qaHooksEnabled()).toBe(false);
  });

  it('is on in unit tests (component tests read the hooks)', () => {
    vi.stubEnv('MODE', 'test');
    vi.stubGlobal('navigator', { webdriver: false });
    vi.stubGlobal('location', { search: '' });
    expect(qaHooksEnabled()).toBe(true);
  });

  it('is decided once per page', () => {
    vi.stubEnv('MODE', 'production');
    vi.stubGlobal('navigator', { webdriver: false });
    vi.stubGlobal('location', { search: '' });
    expect(qaHooksEnabled()).toBe(false);
    vi.stubGlobal('navigator', { webdriver: true });
    expect(qaHooksEnabled()).toBe(false);
  });
});
