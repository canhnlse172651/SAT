import { test, expect } from '@playwright/test';
import { api, evidence, seedGvPage, T11 } from './helpers';

test('[001:AC-8.5] [001:AC-2.1] TC-036 T12 kiểm từng ô: bắt buộc, độ dài, định dạng', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const before = (await api(page, 'GET', '/api/students')).workspaceTotal;
  await page.goto(T11);
  await page.getByRole('button', { name: 'Thêm học viên' }).first().click();
  const dlg = page.getByRole('dialog');
  const name = dlg.getByRole('textbox', { name: 'Họ tên', exact: true });
  const email = dlg.getByRole('textbox', { name: 'Email', exact: true });
  const phone = dlg.getByRole('textbox', { name: 'Số điện thoại', exact: true });
  const note = dlg.getByRole('textbox', { name: 'Ghi chú', exact: true });
  const add = dlg.getByRole('contentinfo').getByRole('button', { name: 'Thêm học viên' });

  // 1. empty
  await add.click();
  await expect(name).toHaveAccessibleDescription(/Vui lòng nhập họ tên\./);
  await expect(email).toHaveAccessibleDescription(/Vui lòng nhập email\./);
  await evidence(page, 'TC-036', 1);

  // 2. name 101 characters, "a@b", "12345", note 501 characters (typed by the user)
  const long101 = 'A'.repeat(101);
  const long501 = 'g'.repeat(501);
  await name.fill('');
  await name.pressSequentially(long101, { delay: 0 });
  await email.fill('a@b');
  await phone.fill('12345');
  await note.fill('');
  await note.pressSequentially(long501, { delay: 0 });
  await add.click();
  await expect(email).toHaveAccessibleDescription(/Email không đúng định dạng\./);
  await expect(phone).toHaveAccessibleDescription(/Số điện thoại gồm 9–15 chữ số, có thể bắt đầu bằng dấu \+\./);
  await evidence(page, 'TC-036', 2);
  await expect.soft(name, 'Họ tên 101 ký tự → "Họ tên phải có 2–100 ký tự."').toHaveAccessibleDescription(/Họ tên phải có 2–100 ký tự\./);
  await expect.soft(note, 'Ghi chú 501 ký tự → "Ghi chú tối đa 500 ký tự."').toHaveAccessibleDescription(/Ghi chú tối đa 500 ký tự\./);
  expect((await api(page, 'GET', '/api/students')).workspaceTotal).toBe(before);
  await ctx.close();
});
