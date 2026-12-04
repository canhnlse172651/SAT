import { expect, test } from '@playwright/test';
import { DESKTOP, ORIGIN, closeOpened, newCtx } from './helpers';

test.afterEach(closeOpened);

test('[025:NFR-8] TC-060 POST /api/app-events: launch → 204, an extra "email" field → 400 VALIDATION_ERROR; opening "/" reports a launch (kind, mode, platform, version only)', async ({ browser }) => {
  const { page } = await newCtx(browser, { viewport: DESKTOP });
  // 1. Gửi POST /api/app-events { kind: launch, mode: browser, platform: windows, version: "1" } (có Origin)
  const ok = await page.request.post('/api/app-events', {
    data: { kind: 'launch', mode: 'browser', platform: 'windows', version: '1' },
    headers: { Origin: ORIGIN },
  });
  expect(ok.status()).toBe(204);
  // 2. Gửi thêm trường "email"
  const bad = await page.request.post('/api/app-events', {
    data: { kind: 'launch', mode: 'browser', platform: 'windows', version: '1', email: 'x@y.z' },
    headers: { Origin: ORIGIN },
  });
  expect(bad.status()).toBe(400);
  expect((await bad.json()).error.code).toBe('VALIDATION_ERROR');
  // 3. Mở / — the page reports its launch (the server log line app.event was read in the QA run: report)
  const sent = page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith('/api/app-events'));
  const answered = page.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/api/app-events'));
  await page.goto('/');
  const body = JSON.parse((await sent).postData() ?? '{}');
  expect((await answered).status()).toBe(204);
  expect(Object.keys(body).sort()).toEqual(['kind', 'mode', 'platform', 'version']);
  expect(body.kind).toBe('launch');
  expect(body.mode).toBe('browser');
  expect(body.platform).toBe('windows');
  expect(body.version).toMatch(/^[\w.:-]{1,40}$/);
});
