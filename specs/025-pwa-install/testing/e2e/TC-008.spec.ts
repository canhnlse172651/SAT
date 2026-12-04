import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gvPage, installButton } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-2.1] TC-008 GV on a new iPad (Mac user agent + touch), no browser offer: "Cài ứng dụng" at the sidebar foot', async ({ browser }) => {
  const { page } = await gvPage(browser, { device: 'ipad' });
  // 1. Mở T01 (không phát lời mời)
  await page.goto('/gv');
  await expect(page).toHaveTitle(/Dashboard/);
  const btn = page.getByRole('complementary').getByRole('button', { name: 'Cài ứng dụng' });
  await expect(btn).toBeVisible();
  await expect(installButton(page)).toHaveCount(1);
  await evidence(page, 'TC-008', 1);
});
