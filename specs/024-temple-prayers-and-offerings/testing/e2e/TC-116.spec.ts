import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { api, call, closeOpened, myPrayers, newHv, reqId, setBalance, txs } from './helpers';

test.afterEach(closeOpened);

const m1 = async (page: Page) => (await api(page, 'GET', '/api/missions/today')).missions[1];

test('[024:AC-8.6] [024:AC-10.7] TC-116 API: only a newly saved prayer and a newly debited offering count for the mission, once each', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await setBalance(page, 100);
  await api(page, 'POST', '/api/dev/missions', { ids: ['topic', 'temple', 'run-1'], progress: [0, 0, 0] });
  // 1. empty prayer → 400, progress 0
  const r1 = await call(page, 'POST', '/api/temple/prayers', { requestId: reqId(), text: '' });
  expect(r1.status).toBe(400);
  expect((await m1(page)).progress).toBe(0);
  // 2. the same prayer 3 times (same R2) → one prayer, progress 1
  const R2 = reqId();
  for (let i = 0; i < 3; i++) {
    const r = await call(page, 'POST', '/api/temple/prayers', { requestId: R2, text: 'Bình an' });
    console.log('R2', i, r.status);
    expect(r.status).toBeLessThan(300);
  }
  expect((await myPrayers(page)).map((p) => p.text)).toEqual(['Bình an']);
  expect((await m1(page)).progress).toBe(1);
  // 3. offering 500 xu with 100 xu → 409 INSUFFICIENT_COINS, progress 1
  const r3 = await call(page, 'POST', '/api/temple/offerings', { requestId: reqId(), amount: 500 });
  expect(r3.status).toBe(409);
  expect(r3.body.error.code).toBe('INSUFFICIENT_COINS');
  expect((await m1(page)).progress).toBe(1);
  // 4. offering 10 xu 3 times (same R4) → debited once, progress 2, done
  const R4 = reqId();
  for (let i = 0; i < 3; i++) {
    const r = await call(page, 'POST', '/api/temple/offerings', { requestId: R4, amount: 10 });
    console.log('R4', i, r.status);
    expect(r.status).toBeLessThan(300);
  }
  const t = await txs(page);
  expect(t.filter((x: any) => x.kind === 'offering').map((x: any) => x.amount)).toEqual([-10]);
  expect((await api(page, 'GET', '/api/game')).wallet.balance).toBe(90);
  const m = await m1(page);
  console.log('mission', JSON.stringify(m));
  expect(m.id).toBe('temple');
  expect(m.progress).toBe(2);
  expect(m.state).toBe('done');
});
