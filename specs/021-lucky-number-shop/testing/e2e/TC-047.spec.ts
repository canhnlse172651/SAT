import { expect, test } from '@playwright/test';
import { buyApi, closeOpened, newHv, setVnTime, state, sweep, vnDay, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-10.4] TC-047 a purchase at 19:59:58 counts in today\'s draw; one at 20:00:01 is refused LUCKY_DRAW_CLOSED', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await wallet(page, 500);
  const t = await setVnTime(page, '19:59:58');
  const day = vnDay(t);
  const r1 = await buyApi(page, [1], undefined, day);
  expect(r1.status, JSON.stringify(r1.body)).toBe(201);
  await setVnTime(page, '20:00:01');
  const r2 = await buyApi(page, [2], undefined, day);
  expect(r2.status).toBe(409);
  expect(r2.body.error.code).toBe('LUCKY_DRAW_CLOSED');
  await sweep(page);
  const s = await state(page);
  expect(s.latest).toMatchObject({ status: 'done', day, numbers: [1] });
  expect(s.balance).toBe(400 + (s.latest.wins.length ? 1000 : 0));
  expect(s.open.tickets).toEqual([]);
});
