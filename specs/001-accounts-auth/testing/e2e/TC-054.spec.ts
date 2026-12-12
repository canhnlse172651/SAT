import { test, expect } from '@playwright/test';
import { activeStudent, api, evidence, row, seedGvPage, signedInPage, T11 } from './helpers';

test('[001:AC-13.1] [001:AC-13.2] TC-054 Xóa HV chưa có bài nộp: hộp thoại, biến mất, phiên kết thúc, Email dùng lại được', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const hv = await activeStudent(page, { name: 'Sẽ Bị Xóa' });
  const two = await signedInPage(browser, hv.email, hv.password!);

  // 1. "Xóa", read, confirm
  await page.goto(T11);
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill(hv.email);
  await row(page, hv.email).getByRole('button', { name: `Xóa ${hv.name}` }).click();
  const dlg = page.getByRole('alertdialog');
  await expect(dlg).toContainText(hv.name);
  await expect(dlg).toContainText(hv.email);
  await expect(dlg).toContainText('đang tham gia 0 lớp');
  await expect(dlg).toContainText('Thao tác này không thể hoàn tác.');
  await evidence(page, 'TC-054', 1);
  await dlg.getByRole('button', { name: 'Xóa' }).click();
  await expect(row(page, hv.email)).toHaveCount(0);
  expect((await api(page, 'GET', `/api/students?q=${encodeURIComponent(hv.email)}`)).total).toBe(0);
  await evidence(page, 'TC-054', 2);

  // 2. the HV acts in context 2
  await two.page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tài khoản' }).click();
  await expect(two.page).toHaveURL(/\/dang-nhap/, { timeout: 15_000 });
  await evidence(two.page, 'TC-054', 3);
  await two.ctx.close();

  // 3. a new HV with the same e-mail
  await page.getByRole('button', { name: 'Thêm học viên' }).first().click();
  const add = page.getByRole('dialog');
  await add.getByRole('textbox', { name: 'Họ tên', exact: true }).fill('Dùng Lại Email');
  await add.getByRole('textbox', { name: 'Email', exact: true }).fill(hv.email);
  await add.getByRole('contentinfo').getByRole('button', { name: 'Thêm học viên' }).click();
  await expect(add.getByRole('list', { name: 'Học viên vừa thêm' })).toContainText(hv.email);
  await evidence(page, 'TC-054', 4);
  await ctx.close();
});
