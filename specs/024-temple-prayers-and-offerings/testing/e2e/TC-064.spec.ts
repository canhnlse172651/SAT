import { expect, test } from '@playwright/test';
import { api, closeOpened, newHv, offerApi, setBalance, txs } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-10.1] TC-064 an offering above the balance: 409 INSUFFICIENT_COINS, balance unchanged, no transaction', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await setBalance(page, 100);
  // 1. POST /api/temple/offerings { amount: 150 }
  const r = await offerApi(page, 150);
  console.log(r.status, JSON.stringify(r.body));
  expect(r.status).toBe(409);
  expect(r.body.error.code).toBe('INSUFFICIENT_COINS');
  const st = await api(page, 'GET', '/api/temple');
  expect([st.balance, st.offered]).toEqual([100, 0]);
  expect(await txs(page)).toEqual([]);
});
