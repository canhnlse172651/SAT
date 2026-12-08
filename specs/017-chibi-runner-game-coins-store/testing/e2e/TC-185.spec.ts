import { expect, test } from '@playwright/test';
import { closeOpened, evidence, expectScene3dError, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

// V26-96: không có WebGL → S24 hiển thị màn hình lỗi 3D ở vị trí gian hàng (không bản 2D).
test('[017:AC-21.6] TC-185 không có WebGL: S24 chỉ có màn hình lỗi 3D, "Quay lại" về S09', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { noWebGL: true });
  await wallet(page, { balance: 1250 });
  await page.goto('/hv/xep-hang');
  await page.getByRole('link', { name: 'Cửa hàng' }).or(page.getByRole('button', { name: 'Cửa hàng' })).first().click();
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang$/, { timeout: 20_000 });
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible({ timeout: 20_000 });
  const back = page.getByRole('button', { name: 'Quay lại' }).or(page.getByRole('link', { name: 'Quay lại' })).first();
  await expect(back).toBeVisible();
  await expectScene3dError(page);
  await expect(page.getByText('1.250 xu', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('radiogroup', { name: 'Giới tính' })).toHaveCount(0);
  await expect(page.getByRole('radiogroup', { name: 'Nhóm' })).toHaveCount(0);
  await expect(page.getByRole('list', { name: 'Kệ trưng bày' })).toHaveCount(0);
  await expect(page.getByText(/\d xu$/)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Mua/ })).toHaveCount(0);
  await expect(page.locator('[data-booth="2d"], .store-grid, .store-tile')).toHaveCount(0);
  await evidence(page, 'TC-185', 1);
  await back.click();
  await expect(page).toHaveURL(/\/hv\/xep-hang$/, { timeout: 15_000 });
});
