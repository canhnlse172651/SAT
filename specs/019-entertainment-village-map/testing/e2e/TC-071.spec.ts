/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, bodyPoint, closeOpened, label, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-12.9] TC-071 "Lịch sử xu", the list, "Quay lại" stop a walk to a building', async ({ browser }) => {
  test.setTimeout(200000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // 1. Cửa hàng, then "Lịch sử xu" while walking
  let [x, y] = await bodyPoint(page, 'store');
  await page.mouse.click(x, y);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  await page.getByRole('button', { name: 'Lịch sử xu' }).click();
  await page.waitForTimeout(200);
  let v = await village(page);
  expect(v.player.walking).toBe(false);
  expect(v.goal).toBeNull();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(8000);
  await expect(page).toHaveURL(/\/giai-tri$/);
  // 2. AI là triệu phú, then Tab to "Sắp ra mắt" + Enter while walking
  [x, y] = await bodyPoint(page, 'quiz');
  await page.mouse.click(x, y);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  await label(page, 'soon1').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status').filter({ hasText: 'Trò chơi này sắp ra mắt. Hãy quay lại sau.' })).toBeVisible({ timeout: 1000 });
  // the state is written every 150 ms (test-cases.md: wait ≤ 600 ms before reading)
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 600, intervals: [100] }).toBe(false);
  v = await village(page);
  expect(v.player.walking).toBe(false);
  await page.waitForTimeout(6000);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('.village-loading[data-loading="loading"]')).toHaveCount(0);
  // 3. Chạy cùng chibi, then "Quay lại" while walking
  await page.getByRole('button', { name: 'Về nhân vật' }).click();
  [x, y] = await bodyPoint(page, 'runner');
  await page.mouse.click(x, y);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).not.toHaveURL(/\/giai-tri/);
  const left = page.url();
  await page.waitForTimeout(6000);
  expect(page.url()).toBe(left);
  await expect(page.getByText(/Đang tải /)).toHaveCount(0);
  // 4. a far sidewalk point, then "Lịch sử xu": the walk goes on
  await openMap(page);
  const s = (await village(page)).spots.farSidewalk as [number, number];
  await page.mouse.click(s[0], s[1]);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  await page.getByRole('button', { name: 'Lịch sử xu' }).click();
  await page.waitForTimeout(300);
  expect((await village(page)).player.walking).toBe(true);
});
