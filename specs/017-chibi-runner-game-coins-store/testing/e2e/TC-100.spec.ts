import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-11.3] TC-100 không có đường hoàn tiền / bán / tặng / đổi / chuyển', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { balance: 5000, owned: ['shoes:leather'] });
  const before = await api(page, 'GET', '/api/store');
  const other = '6b11419a21a606251bda3364';
  const tries: [string, string, unknown][] = [
    ['POST', '/api/store/refunds', { itemId: 'shoes:leather' }],
    ['POST', '/api/store/sell', { itemId: 'shoes:leather' }],
    ['POST', '/api/store/gifts', { itemId: 'shoes:leather', toUserId: other }],
    ['POST', '/api/store/exchange', { itemId: 'shoes:leather' }],
    ['POST', '/api/game/transfer', { toUserId: other, amount: 100 }],
  ];
  for (const [m, p, b] of tries) {
    const r = await call(page, m, p, b);
    console.log(m, p, r.status);
    expect(r.status, p).toBe(404);
  }
  const after = await api(page, 'GET', '/api/store');
  expect(after.balance).toBe(before.balance);
  expect(after.items.filter((i: { owned: boolean }) => i.owned).map((i: { id: string }) => i.id)).toEqual(['shoes:leather']);
});
