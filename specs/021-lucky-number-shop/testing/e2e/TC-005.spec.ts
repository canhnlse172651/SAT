import { expect, test } from '@playwright/test';
import { S28, balanceOf, choose, closeOpened, evidence, label, lucky, newHv, openMap, settleBoxes, waitLoaded, waitScene, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-1.5] TC-005 "Quay lại" / browser back go to S26 and drop the numbers chosen', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await wallet(page, 500);
  // 1. S26 → the list item "Cửa hàng số may mắn" (keyboard)
  await openMap(page);
  await label(page, 'lucky').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/so-may-man$/);
  await waitLoaded(page);
  await settleBoxes(page);
  // 2. choose 二, 三 → "Quay lại"
  await choose(page, [2, 3]);
  expect((await lucky(page)).selected).toEqual([2, 3]);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Giải trí' })).toBeVisible();
  await waitScene(page);
  await evidence(page, 'TC-005', 'back-1');
  // 3. open S28 again: nothing chosen
  await label(page, 'lucky').focus();
  await page.keyboard.press('Enter');
  await waitLoaded(page);
  expect((await lucky(page)).selected).toEqual([]);
  await expect(page.locator('.lucky-grid [data-state="chosen"]')).toHaveCount(0);
  // 4. choose 四 → browser back
  await choose(page, [4]);
  await page.goBack();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Giải trí' })).toBeVisible();
  // 5. S28 by URL → "Quay lại"
  await page.goto(S28);
  await waitLoaded(page);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Giải trí' })).toBeVisible();
  expect(await balanceOf(page)).toBe(500);
  await evidence(page, 'TC-005', 'back-3');
});
