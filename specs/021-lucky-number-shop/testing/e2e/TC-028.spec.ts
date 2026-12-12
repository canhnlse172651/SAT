import { expect, test } from '@playwright/test';
import { addDays, advance, closeOpened, seedHv, setVnTime, state, vnDay } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-6.1] TC-028 the open draw is today before 20:00:00 and tomorrow from 20:00:00', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2);
  const t = await setVnTime(page, '19:59:50');
  const today = vnDay(t);
  expect((await state(page)).open.day).toBe(today);
  await advance(page, 15_000);
  expect((await state(page)).open.day).toBe(addDays(today, 1));
});
