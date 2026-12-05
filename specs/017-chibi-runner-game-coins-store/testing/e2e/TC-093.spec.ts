/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

const MSG = 'Món này không còn bán hoặc đã đổi giá. Vui lòng tải lại Cửa hàng.';

test('[017:AC-10.7] TC-093 món không có / giá khác → 409 PRICE_CHANGED', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1000 });
  const a = await call(page, 'POST', '/api/store/purchases', { itemId: 'hat:Fake', price: 100, requestId: crypto.randomUUID() });
  expect(a.status, JSON.stringify(a.body)).toBe(409);
  expect(a.body.error.code).toBe('PRICE_CHANGED');
  expect(a.body.error.details?.price).toBeNull();
  expect(a.body.error.message).toBe(MSG);
  const b = await call(page, 'POST', '/api/store/purchases', { itemId: 'shoes:leather', price: 1, requestId: crypto.randomUUID() });
  expect(b.status).toBe(409);
  expect(b.body.error.code).toBe('PRICE_CHANGED');
  expect(b.body.error.details?.price).toBe(200);
  expect(b.body.error.message).toBe(MSG);
  const s = await api(page, 'GET', '/api/store');
  expect(s.balance).toBe(1000);
  expect(s.items.some((i: any) => i.owned)).toBe(false);
});
