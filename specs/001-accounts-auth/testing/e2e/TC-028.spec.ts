import { test, expect } from '@playwright/test';
import { activate, bulkBar, evidence, newStudent, row, search, seedGvPage, T11, uid } from './helpers';

test('[001:AC-7.2] TC-028 Kích hoạt hàng loạt: hộp xác nhận nêu số được kích hoạt / bỏ qua; không có HV Chưa kích hoạt', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const tag = `Lô A ${uid().slice(-5)}`;
  const pend = [await newStudent(page, { name: `${tag} 1` }), await newStudent(page, { name: `${tag} 2` }), await newStudent(page, { name: `${tag} 3` })];
  const active = await activate(page, await newStudent(page, { name: `${tag} 4` }));
  expect(pend).toHaveLength(3);

  await page.goto(T11);
  await search(page, tag, 4);
  await page.getByRole('checkbox', { name: 'Chọn cả trang' }).check();
  await bulkBar(page).getByRole('button', { name: 'Kích hoạt', exact: true }).click();
  const dlg = page.getByRole('alertdialog');
  await expect(dlg).toContainText('Kích hoạt 3 học viên? Hệ thống sẽ tạo tài khoản và gửi email đăng nhập tới từng học viên.');
  await expect(dlg).toContainText('1 học viên sẽ được bỏ qua vì đang ở trạng thái khác.');
  await evidence(page, 'TC-028', 1);
  await dlg.getByRole('button', { name: 'Hủy' }).click();
  await expect(dlg).toHaveCount(0);

  // only the active one
  await bulkBar(page).getByRole('button', { name: 'Bỏ chọn' }).click();
  await row(page, active.email).getByRole('checkbox').check();
  await bulkBar(page).getByRole('button', { name: 'Kích hoạt', exact: true }).click();
  await expect(page.getByText('Không có học viên Chưa kích hoạt nào trong các học viên đã chọn.')).toBeVisible();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await evidence(page, 'TC-028', 2);
  // nobody was activated
  for (const p of pend) await expect(row(page, p.email).getByText('Chưa kích hoạt', { exact: true })).toBeVisible();
  await ctx.close();
});
