import { expect, test } from '@playwright/test';
import { buyApi, closeOpened, drawNow, evidence, latest, newHv, openLucky, preset, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-11.1] TC-050 a ticket matching a winner is "Trúng", the others "Trượt"', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, 500);
  expect((await buyApi(page, [8, 18, 38])).status).toBe(201);
  await preset(page, winnersWith([38], [8, 18]));
  await drawNow(page);
  await openLucky(page);
  const yours = latest(page).locator('.lucky-list[aria-label="Số của bạn"] li');
  await expect(yours.locator('[lang="zh-Hans"]')).toHaveText(['八', '十八', '三十八']);
  await expect(yours.locator('.lucky-chip__tag')).toHaveText([/Trượt$/, /Trượt$/, /Trúng$/]);
  await evidence(page, 'TC-050');
});
