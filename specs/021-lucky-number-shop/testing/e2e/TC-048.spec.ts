import { expect, test } from '@playwright/test';
import { api, buyApi, closeOpened, drawNow, newHv, pause, preset, state, sweep, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-10.5] TC-048 a finished draw never changes: winners, "Trúng" / "Trượt" and the balance stay', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await wallet(page, 500);
  expect((await buyApi(page, [1, 2, 3])).status).toBe(201);
  await preset(page, [1, 11, 21, 31, 41, 51, 61, 71, 81, 91]);
  await drawNow(page);
  const s1 = await state(page);
  const h1 = await api(page, 'GET', '/api/lucky/history');
  expect(s1.latest.status).toBe('done');
  expect(s1.latest.wins).toEqual([1]);
  expect(s1.balance).toBe(200 + 1000);
  await sweep(page);
  await pause(page, true);
  await pause(page, false);
  await sweep(page);
  const s2 = await state(page);
  const h2 = await api(page, 'GET', '/api/lucky/history');
  expect(s2.latest).toEqual(s1.latest);
  expect(s2.balance).toBe(s1.balance);
  expect(h2.draws[0]).toEqual(h1.draws[0]);
});
