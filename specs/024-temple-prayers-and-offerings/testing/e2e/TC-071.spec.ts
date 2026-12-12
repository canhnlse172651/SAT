import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, offerApi, prayApi, setBalance, txs } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-10.6] TC-071 no daily limit on offerings, no xu for practice, the runner\'s daily xu untouched, no cancel / refund API', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await setBalance(page, 200);
  const home0 = await api(page, 'GET', '/api/game');
  // 1. Cúng dường 10 xu 15 lần trong ngày
  const rs = [];
  for (let i = 0; i < 15; i++) rs.push(await offerApi(page, 10));
  console.log('15 offerings →', rs.map((r) => r.status).join(','));
  for (const r of rs) expect(r.status).toBe(201);
  // a prayer too (practice earns nothing)
  expect((await prayApi(page, 'Cầu cho mọi người bình an')).status).toBe(201);
  // 2. GET /api/game (trang chủ trò chạy: "Hôm nay: {x}/300 xu")
  const home1 = await api(page, 'GET', '/api/game');
  console.log('runner today before', JSON.stringify(home0.wallet), 'after', JSON.stringify(home1.wallet));
  expect(home1.wallet.earnedToday).toBe(home0.wallet.earnedToday);
  expect(home1.wallet.dailyCap).toBe(300);
  expect(home1.wallet.balance).toBe(50);
  const t = await txs(page);
  expect(t).toHaveLength(15);
  expect(t.every((x: any) => x.kind === 'offering' && x.amount === -10)).toBe(true);
  expect(t.filter((x: any) => x.amount > 0)).toEqual([]);
  // no cancel / refund / transfer API
  const tries: Record<string, number> = {};
  const txId = t[0].id ?? 'x';
  for (const [m, p] of [
    ['DELETE', '/api/temple/offerings'],
    ['DELETE', `/api/temple/offerings/${txId}`],
    ['POST', `/api/temple/offerings/${txId}/refund`],
    ['POST', '/api/temple/offerings/refund'],
    ['POST', '/api/temple/offerings/transfer'],
    ['PATCH', `/api/temple/offerings/${txId}`],
  ] as const)
    tries[`${m} ${p}`] = (await call(page, m, p, m === 'DELETE' ? undefined : { amount: 10 })).status;
  console.log(JSON.stringify(tries));
  for (const s of Object.values(tries)) expect(s).toBe(404);
  expect((await api(page, 'GET', '/api/temple')).balance).toBe(50);
});
