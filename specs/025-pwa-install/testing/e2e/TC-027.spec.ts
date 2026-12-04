import { expect, test } from '@playwright/test';
import { closeOpened, evidence, expectOfflineState, newCtx, offlineHeading, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-5.1] TC-027 installed app opened at "/" without network (guest, worker active): "Không có kết nối mạng"', async ({ browser }) => {
  const { ctx, page } = await newCtx(browser, { installed: true });
  // service worker đã kích hoạt (an earlier launch)
  await page.goto('/');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await waitSw(page);
  // 1. setOffline(true)
  await ctx.setOffline(true);
  // 2. Mở /
  const t0 = Date.now();
  await page.goto('/');
  await expect(offlineHeading(page)).toBeVisible({ timeout: 3000 });
  expect(Date.now() - t0).toBeLessThanOrEqual(3000);
  await expectOfflineState(page);
  await evidence(page, 'TC-027', 1);
});
