import { test, expect } from '@playwright/test';
import { api, bulkBar, evidence, HEADER, importApi, newGvPage, studentRows, T11, xlsx } from './helpers';

test('[001:AC-7.2] [001:AC-7.4] TC-030 Kích hoạt hàng loạt quá 500 HV bị từ chối', async ({ browser }) => {
  test.setTimeout(180_000);
  const { ctx, page } = await newGvPage(browser, 'Cô Năm Trăm');
  await importApi(page, xlsx([HEADER, ...studentRows(500, 'Lô 500')]));
  await importApi(page, xlsx([HEADER, ...studentRows(1, 'Lô 1')]));
  expect((await api(page, 'GET', '/api/students?status=pending')).total).toBe(501);

  await page.goto(T11);
  await page.getByRole('radiogroup', { name: 'Lọc trạng thái' }).getByRole('radio', { name: /^Chưa kích hoạt/ }).click();
  await page.getByRole('checkbox', { name: 'Chọn cả trang' }).check();
  await bulkBar(page).getByRole('button', { name: 'Chọn tất cả 501 học viên khớp bộ lọc' }).click();
  await bulkBar(page).getByRole('button', { name: 'Kích hoạt', exact: true }).click();
  const dlg = page.getByRole('alertdialog');
  await expect(dlg).toBeVisible({ timeout: 15_000 });
  await expect(dlg).toContainText('Kích hoạt 501 học viên?');
  await dlg.getByRole('button', { name: 'Kích hoạt' }).click();
  await expect(page.getByText('Mỗi lần chỉ kích hoạt được tối đa 500 học viên. Vui lòng chọn ít hơn.')).toBeVisible();
  await evidence(page, 'TC-030', 1);
  await page.waitForTimeout(2_000);
  const after = await api(page, 'GET', '/api/students?status=pending');
  expect(after.total).toBe(501);
  expect(after.counts.active).toBe(0);
  await ctx.close();
});
