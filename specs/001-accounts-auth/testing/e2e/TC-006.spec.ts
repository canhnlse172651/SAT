import { test, expect } from '@playwright/test';
import { evidence, freshEmail, GV_VIEW } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-2.4] TC-006 Xác nhận mật khẩu không khớp', async ({ page }) => {
  await page.goto('/dang-ky');
  const email = freshEmail('tc006');
  await page.getByRole('textbox', { name: 'Họ tên', exact: true }).fill('Cô Không Khớp');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
  await page.getByRole('textbox', { name: 'Mật khẩu', exact: true }).fill('Matkhau123');
  await page.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true }).fill('Matkhau124');
  await page.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await expect(page.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true })).toHaveAccessibleDescription(
    /Mật khẩu xác nhận không khớp\./,
  );
  await expect(page).toHaveURL(/\/dang-ky$/);
  expect((await page.request.get('/api/session')).status()).toBe(401);
  // not created: signing in with it fails
  const login = await page.request.post('/api/auth/login', {
    data: { email, password: 'Matkhau123' },
    headers: { Origin: new URL(page.url()).origin },
  });
  expect(login.status()).toBe(401);
  await evidence(page, 'TC-006', 1);
});
