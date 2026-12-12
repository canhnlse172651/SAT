/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-10.2] TC-086 API mua: 201, trừ xu, sở hữu, một giao dịch', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { balance: 300 });
  const s0 = await api(page, 'GET', '/api/store');
  const item = s0.items.find((i: any) => i.id === 'shoes:leather');
  expect(item.price).toBe(200);
  const r = await call(page, 'POST', '/api/store/purchases', { itemId: item.id, price: 200, requestId: crypto.randomUUID() });
  expect(r.status, JSON.stringify(r.body)).toBe(201);
  const s1 = await api(page, 'GET', '/api/store');
  expect(s1.balance).toBe(100);
  expect(s1.items.find((i: any) => i.id === item.id).owned).toBe(true);
  const tx = await api(page, 'GET', '/api/game/transactions');
  expect(tx.items.length).toBe(1);
  expect(tx.items[0]).toMatchObject({ kind: 'purchase', amount: -200, balanceAfter: 100 });
});
