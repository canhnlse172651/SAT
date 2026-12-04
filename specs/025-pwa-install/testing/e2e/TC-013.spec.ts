import { expect, test } from '@playwright/test';
import { appInstalled, closeOpened, evidence, hvPage, installButton, offerInstall } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-2.4] TC-013 SAT already installed on this browser (offer then "appinstalled", reload without an offer): no "Cài ứng dụng" on S01', async ({ browser }) => {
  const { page } = await hvPage(browser);
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await offerInstall(page);
  await expect(installButton(page)).toBeVisible();
  await appInstalled(page);
  await expect(installButton(page)).toHaveCount(0);
  // tải lại trang không phát lời mời
  await page.reload();
  // 1. Mở S01 sau khi tải lại
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await page.waitForTimeout(1500);
  await expect(installButton(page)).toHaveCount(0);
  await evidence(page, 'TC-013', 1);
});
