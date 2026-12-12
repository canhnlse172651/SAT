import { test, expect } from '@playwright/test';
import { clearThrottles, evidence, GV_VIEW, signIn } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-3.1] [001:AC-2.2] TC-009 GV đăng nhập ở A01 (e-mail không phân biệt hoa thường, mật khẩu có phân biệt)', async ({ page }) => {
  await page.goto('/dang-nhap');
  await clearThrottles(page);
  await signIn(page, ' LAN@sat.dev ', 'LanHSK2026');
  await expect(page).toHaveURL(/\/gv(\/|$)/);
  await expect(page.getByRole('complementary').getByText('Cô Lan', { exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
  // "tới T01" (/gv, Dashboard) — D-REL-1 opens T02 "Lớp học" instead.
  await expect.soft(page, 'AC-3.1: tới T01 (/gv)').toHaveURL(/\/gv$/);
  await evidence(page, 'TC-009', 1);

  // log out (T17) and sign in with the wrong-case password
  await page.goto('/gv/tai-khoan');
  await page.getByRole('button', { name: 'Đăng xuất' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(page).toHaveURL(/\/dang-nhap/);
  await signIn(page, 'lan@sat.dev', 'lanhsk2026');
  await expect(page.getByText('Email hoặc mật khẩu không đúng.')).toBeVisible();
  await expect(page).toHaveURL(/\/dang-nhap/);
  await evidence(page, 'TC-009', 2);
  await clearThrottles(page);
});
