import { expect, test } from '@playwright/test';
import { call, closeOpened, newHv, newPage } from './helpers';

test.afterAll(closeOpened);

const BODY = { kind: 'scene3dError', screen: 'S23', reason: 'chunk', dpr: 2, width: 390, height: 844, coarse: true, ua: 'Chrome Android 131' };

test('[017:AC-12.18] TC-216 POST /api/client-events: 204 hợp lệ, 400 khi thừa trường / ua đầy đủ / reason lạ, 401 khi chưa đăng nhập', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  const r1 = await call(page, 'POST', '/api/client-events', BODY);
  expect(r1.status).toBe(204);
  expect(r1.body === '' || r1.body === null || r1.body === undefined || (typeof r1.body === 'object' && Object.keys(r1.body).length === 0)).toBe(true);
  for (const [what, body] of [
    ['email', { ...BODY, email: 'hv@sat.dev' }],
    ['ua đầy đủ', { ...BODY, ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' }],
    ['reason slow', { ...BODY, reason: 'slow' }],
  ] as const) {
    const r = await call(page, 'POST', '/api/client-events', body);
    expect(r.status, what).toBe(400);
    expect(r.body.error.code, what).toBe('VALIDATION_ERROR');
  }
  const anon = await newPage(browser);
  await anon.page.goto('/');
  const r5 = await call(anon.page, 'POST', '/api/client-events', BODY);
  expect(r5.status).toBe(401);
  expect(r5.body.error.code).toBe('UNAUTHENTICATED');
});
