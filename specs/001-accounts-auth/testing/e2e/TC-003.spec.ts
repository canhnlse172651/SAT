import { test, expect } from '@playwright/test';
import { evidence, GV_VIEW } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-1.3] [001:AC-2.1] TC-003 A02 báo lỗi từng ô, giữ Họ tên/Email, xóa hai ô mật khẩu', async ({ page }) => {
  await page.goto('/dang-ky');
  const name = page.getByRole('textbox', { name: 'Họ tên', exact: true });
  const email = page.getByRole('textbox', { name: 'Email', exact: true });
  const pw = page.getByRole('textbox', { name: 'Mật khẩu', exact: true });
  const pw2 = page.getByRole('textbox', { name: 'Xác nhận mật khẩu', exact: true });
  const submit = page.getByRole('button', { name: 'Tạo tài khoản' });

  // 1. all empty
  await submit.click();
  await expect(name).toHaveAccessibleDescription(/Vui lòng nhập họ tên\./);
  await expect(email).toHaveAccessibleDescription(/Vui lòng nhập email\./);
  await expect(pw).toHaveAccessibleDescription(/Vui lòng nhập mật khẩu\./);
  await evidence(page, 'TC-003', 1);

  // 2. name "A", email "an@mail"
  await name.fill('A');
  await email.fill('an@mail');
  await pw.fill('Matkhau123');
  await pw2.fill('Matkhau123');
  await submit.click();
  await expect(name).toHaveAccessibleDescription(/Họ tên phải có 2–100 ký tự\./);
  await expect(email).toHaveAccessibleDescription(/Email không đúng định dạng\./);
  await expect(name).toHaveValue('A');
  await expect(email).toHaveValue('an@mail');
  await expect(pw).toHaveValue('');
  await expect(pw2).toHaveValue('');
  await evidence(page, 'TC-003', 2);

  // 3. e-mail with a diacritic
  await email.fill('nguyễn@mail.com');
  await submit.click();
  await expect(email).toHaveAccessibleDescription(/Email không đúng định dạng\./);
  await expect(email).toHaveValue('nguyễn@mail.com');
  await expect(page).toHaveURL(/\/dang-ky$/);
  expect((await page.request.get('/api/session')).status()).toBe(401);
  await evidence(page, 'TC-003', 3);
});
