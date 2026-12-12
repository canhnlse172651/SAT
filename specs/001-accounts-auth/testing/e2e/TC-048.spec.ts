import { test, expect } from '@playwright/test';
import { bodyRows, evidence, newGvPage, seedGvPage, T11 } from './helpers';

test('[001:AC-11.5] TC-048 T11 trống: chưa có HV / không tìm thấy, "Xóa bộ lọc"', async ({ browser }) => {
  // 1. a new GV
  const g = await newGvPage(browser, 'Cô Mới Tinh');
  await g.page.goto(T11);
  const empty = g.page.getByRole('heading', { name: 'Chưa có học viên nào.' });
  await expect(empty).toBeVisible();
  const box = g.page.locator('.empty, [class*="empty"]').filter({ has: empty }).first();
  await expect(box.getByRole('button', { name: 'Thêm học viên' })).toBeVisible();
  await expect(box.getByRole('button', { name: 'Import Excel' })).toBeVisible();
  await evidence(g.page, 'TC-048', 1);
  await g.ctx.close();

  // 2. the seed GV searches "zzzz"
  const { ctx, page } = await seedGvPage(browser);
  await page.goto(T11);
  await expect(bodyRows(page).first()).toBeVisible();
  const all = await bodyRows(page).count();
  await page.getByRole('searchbox', { name: 'Tìm học viên' }).fill('zzzz');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy học viên phù hợp.' })).toBeVisible();
  await expect(bodyRows(page)).toHaveCount(0);
  await evidence(page, 'TC-048', 2);
  await page.getByRole('button', { name: 'Xóa bộ lọc' }).click();
  await expect(page.getByRole('searchbox', { name: 'Tìm học viên' })).toHaveValue('');
  await expect(bodyRows(page)).toHaveCount(all);
  await expect(page.getByRole('radio', { name: /^Tất cả/ })).toBeChecked();
  await evidence(page, 'TC-048', 3);
  await ctx.close();
});
