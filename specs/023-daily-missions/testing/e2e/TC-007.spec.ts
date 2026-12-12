import { expect, test } from '@playwright/test';
import { closeOpened, newHv, pray, today, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-2.2] TC-007 a prayer before S26 is ever opened picks the day (balance 50 → "temple") and counts 1/2', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, 50, 0);
  const p = await pray(page, 'Cầu cho kỳ thi HSK thuận lợi');
  expect(p.status, JSON.stringify(p.body)).toBe(201);
  const t = await today(page);
  console.log(JSON.stringify(t));
  expect(t.day).toBe(new Date(new Date(t.now).getTime() + 7 * 3600_000).toISOString().slice(0, 10));
  expect(t.missions).toHaveLength(3);
  expect(t.missions[1]).toMatchObject({ slot: 'medium', id: 'temple', progress: 1, target: 2, state: 'doing' });
  expect(t.missions[0].progress).toBe(0);
  expect(t.missions[2].progress).toBe(0);
});
