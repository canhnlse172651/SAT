import { test, expect } from '@playwright/test';
import { bodyRows, evidence, HEADER, importApi, newGvPage, newStudent, studentRows, T11, xlsx } from './helpers';

test('[001:AC-11.2] TC-045 T11 phân trang 50 HV, mới thêm trước, tổng số khớp', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newGvPage(browser, 'Cô Năm Lăm');
  await importApi(page, xlsx([HEADER, ...studentRows(55, 'Trang')]));
  const last = await newStudent(page, { name: 'Thêm Sau Cùng' });

  // 1. open T11
  await page.goto(T11);
  await expect(bodyRows(page)).toHaveCount(50);
  await expect(bodyRows(page).first()).toContainText(last.name);
  await expect(page.getByText('56 học viên khớp')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Tất cả 56' })).toBeChecked();
  await evidence(page, 'TC-045', 1);

  // 2. page 2
  await page.getByRole('navigation', { name: 'Phân trang' }).getByRole('button', { name: 'Trang 2' }).click();
  await expect(bodyRows(page)).toHaveCount(6);
  await expect(page.getByRole('main')).not.toContainText(last.name);
  await expect(page.getByText('56 học viên khớp')).toBeVisible();
  await evidence(page, 'TC-045', 2);
  await ctx.close();
});
