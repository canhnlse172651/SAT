import { test, expect } from '@playwright/test';
import { devSession, evidence, HV_VIEW } from './helpers';

test.use({ viewport: HV_VIEW });

test('[001:AC-5.1] TC-018 HV đăng xuất ở S10, Quay lại không hiện S10', async ({ page }) => {
  await devSession(page, { role: 'HV' });
  await page.goto('/hv');
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tài khoản' }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).click();
  const dlg = page.getByRole('alertdialog');
  await expect(dlg.getByRole('heading', { name: 'Đăng xuất khỏi SAT?' })).toBeVisible();
  await expect(dlg).toContainText('Bạn sẽ cần email và mật khẩu để đăng nhập lại.');
  await evidence(page, 'TC-018', 1);
  await dlg.getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(page).toHaveURL(/\/dang-nhap/);
  await expect(page.getByText('Đã đăng xuất.')).toBeVisible();
  await evidence(page, 'TC-018', 2);

  await page.goBack();
  await expect(page).toHaveURL(/\/dang-nhap/);
  await expect(page.getByRole('heading', { name: 'Thông tin cá nhân' })).toHaveCount(0);
  await evidence(page, 'TC-018', 3);
});
