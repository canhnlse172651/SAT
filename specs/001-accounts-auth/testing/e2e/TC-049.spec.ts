import { test, expect } from '@playwright/test';
import { activeStudent, clearThrottles, evidence, freshEmail, getStudent, newPage, outbox, passwordOf, row, seedGvPage, signIn, T11, waitMails } from './helpers';

test('[001:AC-11.6] TC-049 Sửa HV Đã kích hoạt (kể cả Email): không gửi thư, Email mới dùng cho đăng nhập và đặt lại mật khẩu', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const hv = await activeStudent(page, { name: 'Sửa Thông Tin Cũ' });
  const newMail = freshEmail('emoi');
  const newName = `Sửa Thông Tin Mới ${hv.id.slice(-4)}`;

  // 1. "Sửa" → change everything → "Lưu thay đổi"
  await page.goto(T11);
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill(hv.email);
  await row(page, hv.email).getByRole('button', { name: `Sửa ${hv.name}` }).click();
  const dlg = page.getByRole('dialog', { name: 'Sửa thông tin học viên' });
  await dlg.getByRole('textbox', { name: 'Họ tên', exact: true }).fill(newName);
  await dlg.getByRole('textbox', { name: 'Số điện thoại', exact: true }).fill('0987654321');
  await dlg.getByRole('textbox', { name: 'Ghi chú', exact: true }).fill('Ghi chú mới TC049');
  await dlg.getByRole('textbox', { name: 'Email', exact: true }).fill(newMail);
  await dlg.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(dlg).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill(newMail);
  const r = row(page, newMail);
  await expect(r).toContainText(newName);
  await expect(r).toContainText('0987654321');
  await expect(r.getByText('Đã kích hoạt', { exact: true })).toBeVisible();
  expect((await getStudent(page, hv.id)).note).toBe('Ghi chú mới TC049');
  await evidence(page, 'TC-049', 1);

  // 2. outbox: no mail sent by the save
  await page.waitForTimeout(2_000);
  expect(await outbox(page, newMail)).toHaveLength(0);
  expect(await outbox(page, hv.email)).toHaveLength(1); // only the activation mail of the precondition

  // 3. sign in with the old e-mail, then the new one (current password)
  const u = await newPage(browser, { width: 390, height: 844 });
  await u.page.goto('/dang-nhap');
  await clearThrottles(u.page);
  await signIn(u.page, hv.email, hv.password!);
  await expect(u.page.getByText('Email hoặc mật khẩu không đúng.')).toBeVisible();
  await signIn(u.page, newMail, hv.password!);
  await expect(u.page).toHaveURL(/\/hv$/, { timeout: 15_000 });
  await evidence(u.page, 'TC-049', 2);
  await u.ctx.close();

  // 4. "Đặt lại mật khẩu" → mail to the new e-mail
  await row(page, newMail).getByRole('button', { name: `Đặt lại mật khẩu ${newName}` }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
  const [mail] = await waitMails(page, newMail, 'new_password');
  expect(passwordOf(mail!)).toMatch(/^[A-Za-z0-9]{10}$/);
  expect(await outbox(page, hv.email, 'new_password')).toHaveLength(0);
  await expect(row(page, newMail).getByText('Đã kích hoạt', { exact: true })).toBeVisible({ timeout: 20_000 });
  await evidence(page, 'TC-049', 3);
  await ctx.close();
});
