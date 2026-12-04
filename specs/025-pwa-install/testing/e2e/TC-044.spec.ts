import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvPage, offlineHeading } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-7.3] TC-044 S09\'s code removed by a new release (404), network up: "Đã có phiên bản mới của SAT." with "Tải lại" → S09 at the same address', async ({ browser }) => {
  const { page } = await hvPage(browser);
  // Đang ở S01
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await page.waitForLoadState('networkidle');
  // chunk của S09 bị chặn trả 404 (bản cũ đã gỡ): every script not loaded yet answers 404
  const blocked: string[] = [];
  const gone = async (route: import('@playwright/test').Route) => {
    blocked.push(new URL(route.request().url()).pathname);
    await route.fulfill({ status: 404, body: 'Not Found' });
  };
  await page.route('**/assets/*.js', gone);
  // 1. Chọn tab "Xếp hạng"
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Xếp hạng' }).click();
  await expect(page.getByRole('heading', { name: 'Đã có phiên bản mới của SAT.' })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole('button', { name: 'Tải lại' })).toBeVisible();
  await expect(offlineHeading(page)).toHaveCount(0);
  expect(blocked.some((p) => /RankingPage-/.test(p))).toBe(true);
  await expect(page).toHaveURL(/\/hv\/xep-hang$/);
  await evidence(page, 'TC-044', 1);
  // 2. Bỏ chặn, chọn "Tải lại"
  await page.unroute('**/assets/*.js', gone);
  await page.getByRole('button', { name: 'Tải lại' }).click();
  await expect(page).toHaveURL(/\/hv\/xep-hang$/);
  await expect(page).toHaveTitle(/Bảng xếp hạng|Xếp hạng/, { timeout: 10_000 });
  await expect(page.getByRole('heading', { name: 'Xếp hạng' }).first()).toBeVisible();
  await evidence(page, 'TC-044', 2);
});
