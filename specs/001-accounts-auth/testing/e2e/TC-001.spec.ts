import { test, expect } from '@playwright/test';
import { clearThrottles, evidence, freshEmail, GV_VIEW } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-1.1] [001:AC-1.4] TC-001 GV tự đăng ký ở A02 vào thẳng T01, workspace mới không có HV', async ({ page }) => {
  await page.goto('/dang-nhap');
  await clearThrottles(page);
  // A01 has no way for a student to sign up.
  await expect(page.getByRole('link', { name: /học viên/i })).toHaveCount(0);
  await page.getByRole('link', { name: 'Đăng ký tài khoản giáo viên' }).click();
  await expect(page).toHaveURL(/\/dang-ky$/);
  await expect(page.getByText('Tài khoản học viên do giáo viên tạo — học viên không tự đăng ký.')).toBeVisible();
  await expect(page.getByRole('link', { name: /học viên/i })).toHaveCount(0);

  await page.getByRole('textbox', { name: 'Họ tên', exact: true }).fill('Cô Test');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(freshEmail('tc001'));
  await page.getByRole('textbox', { name: 'Mật khẩu', exact: true }).fill('Matkhau123');
  await page.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true }).fill('Matkhau123');
  await page.getByRole('button', { name: 'Tạo tài khoản' }).click();

  // Signed in, name in the sidebar.
  const sidebar = page.getByRole('complementary');
  await expect(sidebar.getByText('Cô Test', { exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
  // "Vào thẳng T01" (/gv, Dashboard) — D-REL-1 sends the GV home to T02 "Lớp học" instead.
  await expect.soft(page, 'AC-1.1: vào thẳng T01 (/gv)').toHaveURL(/\/gv$/);
  await evidence(page, 'TC-001', 1);

  await page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'Học viên' }).click();
  await expect(page).toHaveURL(/\/gv\/hoc-vien$/);
  await expect(page.getByRole('heading', { name: 'Chưa có học viên nào.' })).toBeVisible();
  await evidence(page, 'TC-001', 2);
});
