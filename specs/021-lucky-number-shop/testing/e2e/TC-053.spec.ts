import { expect, test } from '@playwright/test';
import { balanceOf, buyApi, closeOpened, dismissMapBoxes, drawNow, evidence, newHv, preset, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-11.4] TC-053 lucky purchases and winnings are outside the runner\'s "Hôm nay: x/300 xu"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, 1000);
  // 1. the runner lobby S27
  await page.goto('/giai-tri/chay-cung-chibi');
  await dismissMapBoxes(page);
  const today = page.getByText(/^Hôm nay: [\d.]+\/300 xu$/);
  await expect(today).toBeVisible({ timeout: 30_000 });
  const before = (await today.textContent())!;
  // 2. 10 numbers, ≥ 1 win
  expect((await buyApi(page, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])).status).toBe(201);
  await preset(page, [1, 2, 3, 4, 50, 60, 70, 80, 90, 100]);
  await drawNow(page);
  expect(await balanceOf(page)).toBe(0 + 4000);
  // 3. S27 again
  await page.goto('/giai-tri/chay-cung-chibi');
  await expect(today).toBeVisible({ timeout: 30_000 });
  expect(await today.textContent()).toBe(before);
  await evidence(page, 'TC-053');
});
