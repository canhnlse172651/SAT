import { afterEach, describe, expect, it, vi } from 'vitest';
import { qaHooksEnabled, qaHooksLean, resetQaHooksForTest } from './qa-hooks';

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

/** The performance harness measures the screens as users get them: it asks for the lean hooks (only the state it reads). */
describe('qaHooksLean', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    resetQaHooksForTest();
  });

  it('is off for the QA scripts (full hooks under automation)', () => {
    vi.stubEnv('MODE', 'production');
    vi.stubGlobal('navigator', { webdriver: true });
    vi.stubGlobal('location', { search: '' });
    expect(qaHooksEnabled()).toBe(true);
    expect(qaHooksLean()).toBe(false);
  });

  it('is on when the perf harness flags the page (window.__satQaLean)', () => {
    vi.stubEnv('MODE', 'production');
    vi.stubGlobal('navigator', { webdriver: true });
    vi.stubGlobal('location', { search: '' });
    vi.stubGlobal('__satQaLean', true);
    expect(qaHooksEnabled()).toBe(true);
    expect(qaHooksLean()).toBe(true);
  });

  it('is on with ?qa=lean in the address (and the hooks are on)', () => {
    vi.stubEnv('MODE', 'production');
    vi.stubGlobal('navigator', { webdriver: false });
    vi.stubGlobal('location', { search: '?qa=lean' });
    expect(qaHooksEnabled()).toBe(true);
    expect(qaHooksLean()).toBe(true);
  });

  it('is off when the hooks are off', () => {
    vi.stubEnv('MODE', 'production');
    vi.stubGlobal('navigator', { webdriver: false });
    vi.stubGlobal('location', { search: '' });
    vi.stubGlobal('__satQaLean', true);
    expect(qaHooksLean()).toBe(false);
  });
});
