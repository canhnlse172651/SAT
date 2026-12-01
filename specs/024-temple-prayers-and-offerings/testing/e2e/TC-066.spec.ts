import { expect, test } from '@playwright/test';
import { api, closeOpened, newHv, offerApi, reqId, setBalance, txs } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-10.2] [024:NFR-5] TC-066 one confirmation sent 5 times debits once; two different ones on 100 xu: one passes, one INSUFFICIENT_COINS', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await setBalance(page, 100);
  // 1. 5 × POST { amount: 100 } cùng một requestId, song song
  const id = reqId();
  const r1 = await Promise.all(Array.from({ length: 5 }, () => offerApi(page, 100, id)));
  console.log('same requestId →', r1.map((r) => `${r.status}:${r.body?.balance ?? r.body?.error?.code}`).join(' '));
  for (const r of r1) expect(r.status).toBe(201);
  let st = await api(page, 'GET', '/api/temple');
  expect([st.balance, st.offered]).toEqual([0, 100]);
  expect((await txs(page)).filter((x: any) => x.kind === 'offering')).toHaveLength(1);
  // 2. 2 yêu cầu requestId khác nhau, song song, số dư 100
  await setBalance(page, 100);
  const r2 = await Promise.all([offerApi(page, 100), offerApi(page, 100)]);
  console.log('two requestIds →', r2.map((r) => `${r.status}:${r.body?.balance ?? r.body?.error?.code}`).join(' '));
  expect(r2.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(r2.find((r) => r.status === 409)!.body.error.code).toBe('INSUFFICIENT_COINS');
  st = await api(page, 'GET', '/api/temple');
  expect([st.balance, st.offered]).toEqual([0, 200]);
  const t = await txs(page);
  expect(t.filter((x: any) => x.kind === 'offering')).toHaveLength(2);
  for (const x of t) expect(x.balanceAfter).toBeGreaterThanOrEqual(0);
});
