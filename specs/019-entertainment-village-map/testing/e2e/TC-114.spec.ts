/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, ORIGIN, api, call, closeOpened, newPage } from './helpers';

test.afterEach(closeOpened);

const VALID = { kind: 'scene3dError', screen: 'S26', reason: 'chunk', dpr: 2, width: 390, height: 844, coarse: true, ua: 'Chrome Android 131' };

test('[019:AC-11.12] TC-114 POST /api/client-events: 204, strict body, 20 per minute, sign-in required', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newPage(browser, { viewport: HD });
  await api(page, 'POST', '/api/dev/session', { role: 'HV' }, 201);
  // 1. a valid event → 204, no body
  const ok = await page.request.fetch('/api/client-events', { method: 'POST', data: VALID, headers: { Origin: ORIGIN } });
  expect(ok.status()).toBe(204);
  expect(await ok.text()).toBe('');
  // 2. unknown field, free text in ua, unknown reason, unknown screen → 400 VALIDATION_ERROR
  const bad: [string, any][] = [
    ['email', { ...VALID, email: 'a@b.c' }],
    ['ua with /', { ...VALID, ua: 'Mozilla/5.0 Chrome' }],
    ['ua > 40', { ...VALID, ua: 'Chrome Android 131 '.repeat(3).trim() }],
    ['reason other', { ...VALID, reason: 'other' }],
    ['screen giai-tri', { ...VALID, screen: 'giai-tri' }],
  ];
  for (const [what, body] of bad) {
    const r = await call(page, 'POST', '/api/client-events', body);
    console.log('[TC-114]', what, r.status, r.body?.error?.code);
    expect(r.status, what).toBe(400);
    expect(r.body?.error?.code, what).toBe('VALIDATION_ERROR');
  }
  // 3. 21 valid events within a minute on a new HV session (the window is per session): 20 × 204, then 429 RATE_LIMITED
  await api(page, 'POST', '/api/dev/session', { role: 'HV' }, 201);
  const statuses: number[] = [];
  let last: any = null;
  for (let k = 0; k < 21; k++) {
    const r = await call(page, 'POST', '/api/client-events', VALID);
    statuses.push(r.status);
    last = r;
  }
  console.log('[TC-114] 21 statuses', statuses.join(','));
  expect(statuses.slice(0, 20).every((s) => s === 204)).toBe(true);
  expect(statuses[20]).toBe(429);
  expect(last.body?.error?.code).toBe('RATE_LIMITED');
  // 4. no session → 401
  const anon = await newPage(browser, { viewport: HD });
  const r = await call(anon.page, 'POST', '/api/client-events', VALID);
  expect(r.status).toBe(401);
});
