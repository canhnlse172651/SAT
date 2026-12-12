import { test, expect } from '@playwright/test';
import { clearThrottles, evidence, freshEmail, newGvPage, newPage, requestReset, RESET_REQUESTED, signIn, waitMails, outbox } from './helpers';

test('[001:AC-14.2] TC-057 GV đổi email đăng nhập ở T17: Email mới dùng cho đăng nhập và thư đặt lại', async ({ browser }) => {
  const { ctx, page, gv } = await newGvPage(browser, 'Cô Đổi Email');
  const newMail = freshEmail('gvmoi');
  // 1. T17 → Email mới + Mật khẩu hiện tại → "Đổi email"
  await page.goto('/gv/tai-khoan');
  const card = page.getByRole('region', { name: 'Đổi email đăng nhập' });
  await card.getByRole('textbox', { name: 'Email mới', exact: true }).fill(newMail);
  await card.getByRole('textbox', { name: 'Mật khẩu hiện tại', exact: true }).fill(gv.password);
  await card.getByRole('button', { name: 'Đổi email' }).click();
  await expect(page.getByText('Đã đổi email đăng nhập.')).toBeVisible();
  await evidence(page, 'TC-057', 1);
  await ctx.close();

  // 2. signed out: old e-mail refused, new one works
  const u = await newPage(browser);
  await u.page.goto('/dang-nhap');
  await clearThrottles(u.page);
  await signIn(u.page, gv.email, gv.password);
  await expect(u.page.getByText('Email hoặc mật khẩu không đúng.')).toBeVisible();
  await signIn(u.page, newMail, gv.password);
  await expect(u.page).toHaveURL(/\/gv(\/|$)/, { timeout: 15_000 });
  await evidence(u.page, 'TC-057', 2);
  await u.ctx.close();

  // 3. A03 with the new e-mail
  const a = await newPage(browser);
  await requestReset(a.page, newMail);
  await expect(a.page.getByText(RESET_REQUESTED)).toBeVisible();
  await waitMails(a.page, newMail, 'gv_password_reset');
  expect(await outbox(a.page, gv.email, 'gv_password_reset')).toHaveLength(0);
  await evidence(a.page, 'TC-057', 3);
  await a.ctx.close();
});
