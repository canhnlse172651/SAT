import { expect, test } from '@playwright/test';
import { api, closeOpened, myPrayers, newHv, prayApi } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-8.1] [024:NFR-6] TC-049 the API refuses a 501-character and a blank prayer with 400', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  // 1. text 501 ký tự
  const r1 = await prayApi(page, 'a'.repeat(501));
  console.log('501 →', r1.status, JSON.stringify(r1.body?.error?.code));
  expect(r1.status).toBe(400);
  // 2. text "   "
  const r2 = await prayApi(page, '   ');
  console.log('blank →', r2.status, JSON.stringify(r2.body?.error?.code));
  expect(r2.status).toBe(400);
  expect(await myPrayers(page)).toEqual([]);
  expect((await api(page, 'GET', '/api/temple')).prayersToday).toBe(0);
  // 500 characters still go through (the limit itself)
  expect((await prayApi(page, 'b'.repeat(500))).status).toBe(201);
});
