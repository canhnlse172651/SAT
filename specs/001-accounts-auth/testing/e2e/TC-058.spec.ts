import { test, expect } from '@playwright/test';
import { api, evidence, freshEmail, newGvPage } from './helpers';

// Precondition "GV seed": a fresh GV is used instead, so a wrong change can never touch the shared seed account.
test('[001:AC-14.3] TC-058 Đổi email bị từ chối: email đã dùng, mật khẩu hiện tại sai', async ({ browser }) => {
  const { ctx, page, gv } = await newGvPage(browser, 'Cô Email Trùng');
  await page.goto('/gv/tai-khoan');
  const card = page.getByRole('region', { name: 'Đổi email đăng nhập' });
  const mail = card.getByRole('textbox', { name: 'Email mới', exact: true });
  const pw = card.getByRole('textbox', { name: 'Mật khẩu hiện tại', exact: true });

  // 1. hv1@sat.dev with the right password
  await mail.fill('hv1@sat.dev');
  await pw.fill(gv.password);
  await card.getByRole('button', { name: 'Đổi email' }).click();
  await expect(card.getByText('Email này đã được sử dụng.')).toBeVisible();
  await evidence(page, 'TC-058', 1);

  // 2. a new e-mail with a wrong password
  await mail.fill(freshEmail('khongdoi'));
  await pw.fill('SaiMatKhau9');
  await card.getByRole('button', { name: 'Đổi email' }).click();
  await expect(card.getByText('Mật khẩu hiện tại không đúng.')).toBeVisible();
  await evidence(page, 'TC-058', 2);
  expect((await api(page, 'GET', '/api/account')).email).toBe(gv.email);
  await ctx.close();
});
