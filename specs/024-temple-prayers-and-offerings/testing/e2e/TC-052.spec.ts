import { expect, test } from '@playwright/test';
import { api, call, closeOpened, msToNextVnDay, newHv, prayApi } from './helpers';

let page: import('@playwright/test').Page | null = null;
test.afterEach(async () => {
  if (page) await call(page, 'DELETE', '/api/dev/clock');
  await closeOpened();
});

test('[024:AC-8.2] TC-052 at 00:00 VN the day count restarts: prayersToday 0, a prayer goes through', async ({ browser }) => {
  test.setTimeout(60_000);
  const hv = await newHv(browser);
  page = hv.page;
  // 10 lời hôm nay
  for (let i = 1; i <= 10; i++) expect((await prayApi(page, `Lời ${i}`)).status).toBe(201);
  const refused = await prayApi(page, 'Lời 11');
  console.log('11th today →', refused.status, refused.body?.error?.code);
  expect(refused.status).toBeGreaterThanOrEqual(400);
  const before = await api(page, 'GET', '/api/temple');
  expect(before.prayersToday).toBe(10);
  // 1. POST /api/dev/clock sang 00:00:05 ngày mai (giờ VN)
  const advanceMs = await msToNextVnDay(page, 5);
  await api(page, 'POST', '/api/dev/clock', { advanceMs });
  // 2. GET /api/temple
  const after = await api(page, 'GET', '/api/temple');
  const vn = new Date(Date.parse(after.now) + 7 * 3600_000).toISOString();
  console.log('before', before.day, before.prayersToday, '→ now (VN)', vn, 'day', after.day, 'prayersToday', after.prayersToday);
  expect(vn.slice(11, 19)).toBe('00:00:05');
  expect(after.day > before.day).toBe(true);
  expect(after.prayersToday).toBe(0);
  // 3. Gửi một lời
  const r = await prayApi(page, 'Lời đầu tiên của ngày mới');
  expect(r.status).toBe(201);
  expect(r.body.today).toBe(1);
});
