import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gvPage, guide } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-4.1] TC-022 new iPad, GV 1280 px: sidebar "Cài ứng dụng" opens the guide "Cài SAT lên màn hình chính"', async ({ browser }) => {
  const { page } = await gvPage(browser, { device: 'ipad' });
  await page.goto('/gv');
  await expect(page).toHaveTitle(/Dashboard/);
  // 1. Mở T01, chọn "Cài ứng dụng" ở thanh bên
  await page.getByRole('complementary').getByRole('button', { name: 'Cài ứng dụng' }).click();
  const dlg = guide(page);
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('ol > li')).toHaveCount(3);
  await expect(dlg.locator('ol > li').nth(0).getByRole('img', { name: 'Biểu tượng Chia sẻ' })).toBeVisible();
  await expect(dlg.locator('ol > li').nth(1)).toHaveText('Chọn “Thêm vào MH chính”.');
  await expect(dlg.locator('ol > li').nth(2)).toHaveText('Chạm “Thêm”.');
  await expect(dlg.getByRole('button', { name: 'Đã hiểu' })).toBeVisible();
  await evidence(page, 'TC-022', 1);
});
