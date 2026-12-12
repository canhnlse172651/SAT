import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, dismissMapBoxes, newHv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-1.3] TC-003 "Quay lại" returns to the screen S26 was opened from, else S01', async ({ browser }) => {
  test.setTimeout(90_000);
  const { ctx, page } = await newHv(browser, { viewport: PHONE });
  await page.goto('/hv/bai-thi');
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Giải trí' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await dismissMapBoxes(page);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(/\/hv\/bai-thi$/);
  // 2. a new tab, the link typed
  const p2 = await ctx.newPage();
  await p2.goto('/giai-tri');
  await dismissMapBoxes(p2);
  await p2.getByRole('button', { name: 'Quay lại' }).click();
  await expect(p2).toHaveURL(/\/hv$/);
});
