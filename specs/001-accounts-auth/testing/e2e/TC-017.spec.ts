import { test, expect } from '@playwright/test';
import { devSession, evidence, GV_VIEW } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-5.1] TC-017 GV đăng xuất ở T17 (hộp xác nhận, Hủy, Quay lại không hiện T17)', async ({ page }) => {
  await devSession(page, { role: 'GV' });
  await page.goto('/gv/lop-hoc');
  await page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'Tài khoản' }).click();
  await expect(page).toHaveURL(/\/gv\/tai-khoan$/);
  await page.getByRole('button', { name: 'Đăng xuất' }).click();
  const dlg = page.getByRole('alertdialog');
  await expect(dlg.getByRole('heading', { name: 'Đăng xuất khỏi SAT?' })).toBeVisible();
  await expect(dlg).toContainText('Bạn sẽ cần email và mật khẩu để đăng nhập lại.');
  await evidence(page, 'TC-017', 1);
  await dlg.getByRole('button', { name: 'Hủy' }).click();
  await expect(dlg).toHaveCount(0);
  await expect(page).toHaveURL(/\/gv\/tai-khoan$/);
  expect((await page.request.get('/api/session')).status()).toBe(200);

  await page.getByRole('button', { name: 'Đăng xuất' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(page).toHaveURL(/\/dang-nhap(\?returnTo=.*)?$/);
  await expect(page.getByText('Đã đăng xuất.')).toBeVisible();
  await evidence(page, 'TC-017', 2);

  await page.goBack();
  await expect(page).toHaveURL(/\/dang-nhap/);
  await expect(page.getByRole('heading', { name: 'Tài khoản', level: 1 })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Đăng nhập', level: 1 })).toBeVisible();
  await evidence(page, 'TC-017', 3);
});
