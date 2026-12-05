/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-10.5] TC-090 API: không đủ xu → 409 INSUFFICIENT_COINS', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { balance: 100 });
  const r = await call(page, 'POST', '/api/store/purchases', { itemId: 'shoes:leather', price: 200, requestId: crypto.randomUUID() });
  expect(r.status).toBe(409);
  expect(r.body.error.code).toBe('INSUFFICIENT_COINS');
  expect(r.body.error.details?.balance).toBe(100);
  const s = await api(page, 'GET', '/api/store');
  expect(s.balance).toBe(100);
  expect(s.items.find((i: any) => i.id === 'shoes:leather').owned).toBe(false);
});
