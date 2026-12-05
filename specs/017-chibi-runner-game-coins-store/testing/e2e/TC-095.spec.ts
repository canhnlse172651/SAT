import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, newPage, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-10.8] TC-095 hai phiên mua cùng lúc vượt số dư: một 201, một INSUFFICIENT_COINS', async ({ browser }) => {
  test.setTimeout(60_000);
  const s1 = await newHv(browser);
  await wallet(s1.page, { balance: 300 });
  const s2 = await newPage(browser);
  await api(s2.page, 'POST', '/api/dev/session', { role: 'HV', userId: s1.id }, 201);
  const [a, b] = await Promise.all([
    call(s1.page, 'POST', '/api/store/purchases', { itemId: 'shoes:boots', price: 250, requestId: crypto.randomUUID() }),
    call(s2.page, 'POST', '/api/store/purchases', { itemId: 'shoes:leather', price: 200, requestId: crypto.randomUUID() }),
  ]);
  console.log(a.status, JSON.stringify(a.body).slice(0, 160), '|', b.status, JSON.stringify(b.body).slice(0, 160));
  const statuses = [a.status, b.status].sort();
  expect(statuses).toEqual([201, 409]);
  const refused = [a, b].find((r) => r.status === 409)!;
  expect(refused.body.error.code).toBe('INSUFFICIENT_COINS');
  expect(refused.body.error.message).toBe('Bạn không đủ xu để mua món này.');
  const bal = (await api(s1.page, 'GET', '/api/store')).balance;
  expect(bal).toBeGreaterThanOrEqual(0);
  expect([50, 100]).toContain(bal);
});
