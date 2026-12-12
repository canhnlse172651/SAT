import { test, expect } from '@playwright/test';
import { evidence, newStudent, passwordOf, row, seedGvPage, T11, waitMails } from './helpers';

test('[001:AC-2.6] TC-008 Không màn hình nào của GV hiển thị mật khẩu; mẫu thư che mật khẩu', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const hv = await newStudent(page, { name: `Mật Khẩu Ẩn ${Date.now().toString(36)}` });
  await page.goto(T11);
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill(hv.name);
  await page.getByRole('button', { name: `Kích hoạt ${hv.name}` }).click();
  await expect(row(page, hv.name).getByText('Đã kích hoạt', { exact: true })).toBeVisible({ timeout: 20_000 });
  const [mail] = await waitMails(page, hv.email, 'activation');
  const pw = passwordOf(mail!);
  await expect(page.locator('body')).not.toContainText(pw);

  await page.getByRole('button', { name: 'Xem mẫu email' }).click();
  const drawer = page.getByRole('dialog');
  await expect(drawer).toContainText('••••••••••');
  await expect(page.locator('body')).not.toContainText(pw);
  await evidence(page, 'TC-008', 1);
  await drawer.getByRole('button', { name: 'Đóng' }).first().click();

  await page.getByRole('button', { name: `Sửa ${hv.name}` }).click();
  const edit = page.getByRole('dialog');
  await expect(edit).toBeVisible();
  await expect(page.locator('body')).not.toContainText(pw);
  for (const input of await edit.locator('input, textarea').all()) expect(await input.inputValue()).not.toContain(pw);
  await evidence(page, 'TC-008', 2);
  await ctx.close();
});
