import { expect, test } from '@playwright/test';
import { api, closeOpened, seedHv, setVnTime, state, sweep, vnDay } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-10.1] TC-044 one draw a day for the workspace even when nobody bought; a second pass adds none', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2);
  expect((await state(page)).open.tickets).toEqual([]);
  const t = await setVnTime(page, '20:00:05');
  const day = vnDay(t);
  await sweep(page);
  const h1 = await api(page, 'GET', '/api/lucky/history');
  const today = h1.draws.filter((d: { day: string }) => d.day === day);
  expect(today).toHaveLength(1);
  expect(today[0].winners).toHaveLength(10);
  expect(new Set(today[0].winners).size).toBe(10);
  await sweep(page);
  const h2 = await api(page, 'GET', '/api/lucky/history');
  expect(h2.draws.filter((d: { day: string }) => d.day === day)).toHaveLength(1);
  expect(h2.draws.find((d: { day: string }) => d.day === day).winners).toEqual(today[0].winners);
  // one per day: no two draws share a day
  const days = h2.draws.map((d: { day: string }) => d.day);
  expect(new Set(days).size).toBe(days.length);
});
