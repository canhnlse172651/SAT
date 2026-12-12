import { expect, test } from '@playwright/test';
import { api, closeOpened, gv, myPrayers, newHv, prayApi, reqId, uid } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-7.6] [024:NFR-5] TC-045 the same prayer request sent 3 times at once is recorded once', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  const text = `Lời cầu nguyện gửi lại ${uid()}`;
  const requestId = reqId();
  // 1. Gửi POST /api/temple/prayers cùng requestId 3 lần (song song)
  const rs = await Promise.all([prayApi(page, text, requestId), prayApi(page, text, requestId), prayApi(page, text, requestId)]);
  console.log(rs.map((r) => `${r.status} ${r.body?.prayer?.id}`).join(' | '));
  for (const r of rs) expect(r.status).toBe(201);
  const ids = new Set(rs.map((r) => r.body.prayer.id));
  expect(ids.size).toBe(1);
  for (const r of rs) expect(r.body.prayer.text).toBe(text);
  // the HV's list: one row
  const mine = await myPrayers(page);
  expect(mine.filter((p) => p.text === text)).toHaveLength(1);
  // T29: one row
  const g = await gv(browser);
  const list = await api(g.page, 'GET', `/api/temple-prayers?q=${encodeURIComponent(text)}`);
  console.log('T29 rows', list.total);
  expect(list.items.filter((r: { text: string }) => r.text === text)).toHaveLength(1);
  expect(list.total).toBe(1);
});
