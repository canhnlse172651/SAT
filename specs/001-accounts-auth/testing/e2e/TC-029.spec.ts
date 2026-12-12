import { test, expect } from '@playwright/test';
import { activate, api, bulkBar, evidence, newStudent, row, search, seedGvPage, T11, uid } from './helpers';

test('[001:AC-7.3] TC-029 Kích hoạt hàng loạt: một thư thất bại không chặn các HV khác; tổng kết', async ({ browser }) => {
  const { ctx, page } = await seedGvPage(browser);
  const tag = `Lô B ${uid().slice(-5)}`;
  const ok1 = await newStudent(page, { name: `${tag} 1` });
  const ok2 = await newStudent(page, { name: `${tag} 2` });
  const bad = await newStudent(page, { name: `${tag} 3`, email: `reject@lo-b-${uid()}.invalid` });
  const locked = await activate(page, await newStudent(page, { name: `${tag} 4` }));
  await api(page, 'POST', `/api/students/${locked.id}/lock`);

  await page.goto(T11);
  await search(page, tag, 4);
  await page.getByRole('checkbox', { name: 'Chọn cả trang' }).check();
  await bulkBar(page).getByRole('button', { name: 'Kích hoạt', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Kích hoạt' }).click();
  await expect(page.getByText('Kích hoạt xong: 2 đã gửi email, 1 gửi email thất bại, 1 bỏ qua.')).toBeVisible({ timeout: 30_000 });
  await expect(row(page, ok1.email).getByText('Đã kích hoạt', { exact: true })).toBeVisible();
  await expect(row(page, ok2.email).getByText('Đã kích hoạt', { exact: true })).toBeVisible();
  await expect(row(page, bad.email).getByText('Gửi email thất bại', { exact: true })).toBeVisible();
  await expect(row(page, locked.email).getByText('Đã khóa', { exact: true })).toBeVisible();
  await evidence(page, 'TC-029', 1);
  await ctx.close();
});
