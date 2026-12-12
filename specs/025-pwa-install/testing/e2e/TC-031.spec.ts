import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvPage, offlineHeading, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-5.5] TC-031 offline state on S01, the network comes back (nothing chosen): S01 reopens by itself', async ({ browser }) => {
  const { ctx, page } = await hvPage(browser);
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await waitSw(page);
  await ctx.setOffline(true);
  await page.reload();
  await expect(offlineHeading(page)).toBeVisible({ timeout: 3000 });
  // 1. setOffline(false) (không chọn gì)
  await ctx.setOffline(false);
  await expect(offlineHeading(page)).toHaveCount(0, { timeout: 10_000 });
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await expect(page).toHaveURL(/\/hv$/);
  await evidence(page, 'TC-031', 1);
});
