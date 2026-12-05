import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-10.6] TC-091 API: đã sở hữu → 409 ALREADY_OWNED', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1000, owned: ['shoes:leather'] });
  const r = await call(page, 'POST', '/api/store/purchases', { itemId: 'shoes:leather', price: 200, requestId: crypto.randomUUID() });
  expect(r.status).toBe(409);
  expect(r.body.error.code).toBe('ALREADY_OWNED');
  expect(r.body.error.message).toBe('Bạn đã sở hữu món này.');
  expect((await api(page, 'GET', '/api/store')).balance).toBe(1000);
});
