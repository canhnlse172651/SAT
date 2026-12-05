import { expect, test } from '@playwright/test';
import { DESKTOP, call, closeOpened, gvPage, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-12.2] TC-064 unknown situation, malformed id and the GV: the same 404', async ({ browser }) => {
  test.setTimeout(60_000);
  const hv = await seedHv(browser, 2, { viewport: DESKTOP });
  const a = await call(hv.page, 'POST', '/api/conversation/progress/khong-co', { mistakes: 0 });
  const b = await call(hv.page, 'POST', `/api/conversation/progress/${encodeURIComponent('abc!')}`, { mistakes: 0 });
  const gv = await gvPage(browser);
  const c = await call(gv.page, 'GET', '/api/conversation/progress');
  console.log('[TC-064]', JSON.stringify([a, b, c]));
  for (const r of [a, b, c]) expect(r.status).toBe(404);
  expect(b.body.error.code).toBe(a.body.error.code);
  expect(c.body.error.code).toBe(a.body.error.code);
  expect(b.body.error.message).toBe(a.body.error.message);
  expect(c.body.error.message).toBe(a.body.error.message);
});
