import { test, expect } from '@playwright/test';
import { api, evidence, freshEmail, newGvPage, newStudent, passwordOf, row, signedInPage, T11, uid, waitMails, waitStatus, outbox } from './helpers';

test('[001:AC-18.4] [001:AC-11.6] TC-070 Sửa Email của HV gửi thất bại rồi "Gửi lại": thư kích hoạt tới Email mới', async ({ browser }) => {
  const { ctx, page } = await newGvPage(browser, 'Cô Sửa Email');
  const wrong = `sai-${uid()}@x.invalid`;
  const hv = await newStudent(page, { name: 'Gõ Sai Email', email: wrong });
  await api(page, 'POST', `/api/students/${hv.id}/activate`);
  await waitStatus(page, hv.id, 'failed');
  const right = freshEmail('dung');

  // 1. "Sửa" → correct e-mail → save
  await page.goto(T11);
  await row(page, hv.name).getByRole('button', { name: `Sửa ${hv.name}` }).click();
  const dlg = page.getByRole('dialog', { name: 'Sửa thông tin học viên' });
  await dlg.getByRole('textbox', { name: 'Email', exact: true }).fill(right);
  await dlg.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect(dlg).toHaveCount(0);
  await expect(row(page, hv.name)).toContainText(right);

  // 2. "Gửi lại"
  await row(page, hv.name).getByRole('button', { name: `Gửi lại ${hv.name}` }).click();
  const confirm = page.getByRole('alertdialog');
  if (await confirm.isVisible().catch(() => false)) await confirm.getByRole('button', { name: 'Gửi lại' }).click();
  await expect(row(page, hv.name).getByText('Đang gửi email', { exact: true })).toBeVisible();
  await expect(row(page, hv.name).getByText('Đã kích hoạt', { exact: true })).toBeVisible({ timeout: 20_000 });
  await evidence(page, 'TC-070', 1);

  // 3. outbox: an activation mail to the new e-mail
  const [mail] = await waitMails(page, right, 'activation');
  expect(await outbox(page, right, 'new_password')).toHaveLength(0);
  const pw = passwordOf(mail!);
  const u = await signedInPage(browser, right, pw);
  await expect(u.page).toHaveURL(/\/hv$/);
  await evidence(u.page, 'TC-070', 2);
  await u.ctx.close();
  await ctx.close();
});
