import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvPage, offlineHeading } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-5.6] TC-032 offline, tab "Xếp hạng" (S09 code never loaded): "Không có kết nối mạng" with "Thử lại", not "Đã xảy ra lỗi"; back online → S09', async ({ browser }) => {
  const { ctx, page } = await hvPage(browser);
  // Đang ở S01 (chưa từng mở S09)
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  // 1. setOffline(true)
  await ctx.setOffline(true);
  // 2. Chọn tab "Xếp hạng"
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Xếp hạng' }).click();
  await expect(offlineHeading(page)).toBeVisible({ timeout: 5000 });
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(page.getByText('Đã xảy ra lỗi')).toHaveCount(0);
  await expect(page).toHaveURL(/\/hv\/xep-hang$/);
  await evidence(page, 'TC-032', 1);
  // 3. setOffline(false), chọn "Thử lại"
  await ctx.setOffline(false);
  const retry = page.getByRole('button', { name: 'Thử lại' });
  if (await retry.isVisible().catch(() => false)) await retry.click().catch(() => undefined);
  await expect(page).toHaveTitle(/Bảng xếp hạng|Xếp hạng/, { timeout: 10_000 });
  await expect(offlineHeading(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Xếp hạng' }).first()).toBeVisible();
  await evidence(page, 'TC-032', 2);
});
