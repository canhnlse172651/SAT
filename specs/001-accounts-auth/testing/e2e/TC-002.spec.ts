import { test, expect, type Page } from '@playwright/test';
import { clearThrottles, evidence, GV_VIEW } from './helpers';

test.use({ viewport: GV_VIEW });

async function registerWith(page: Page, email: string) {
  await page.getByRole('textbox', { name: 'Họ tên', exact: true }).fill('Cô Trùng Email');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
  await page.getByRole('textbox', { name: 'Mật khẩu', exact: true }).fill('Matkhau123');
  await page.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true }).fill('Matkhau123');
  await page.getByRole('button', { name: 'Tạo tài khoản' }).click();
}

test('[001:AC-1.2] [001:AC-2.2] TC-002 A02 từ chối e-mail đã dùng (không phân biệt hoa thường, khoảng trắng)', async ({ page }) => {
  await page.goto('/dang-ky');
  await clearThrottles(page);
  const email = page.getByRole('textbox', { name: 'Email', exact: true });

  await registerWith(page, ' HV1@SAT.dev ');
  await expect(email).toHaveAccessibleDescription('Email này đã được sử dụng.');
  await expect(page).toHaveURL(/\/dang-ky$/);
  await evidence(page, 'TC-002', 1);

  await registerWith(page, 'lan@sat.dev');
  await expect(email).toHaveAccessibleDescription('Email này đã được sử dụng.');
  await expect(page).toHaveURL(/\/dang-ky$/);
  await evidence(page, 'TC-002', 2);

  // still not signed in
  expect((await page.request.get('/api/session')).status()).toBe(401);
});
