import { test, expect } from '@playwright/test';
import { bodyRows, evidence, newGvPage, newStudent, T11, uid } from './helpers';

test('[001:AC-11.3] TC-046 Tìm HV không phân biệt hoa thường và dấu, theo Họ tên hoặc Email', async ({ browser }) => {
  const { ctx, page } = await newGvPage(browser, 'Cô Tìm Kiếm');
  const t = uid();
  const anh = await newStudent(page, { name: 'Nguyễn Thị Ánh', email: `thianh-${t}@sat.dev` });
  const other = await newStudent(page, { name: 'Trần Văn Bình', email: `binh-${t}@sat.dev` });
  await page.goto(T11);
  await expect(bodyRows(page)).toHaveCount(2);
  const box = page.getByRole('searchbox', { name: 'Tìm học viên' });
  let n = 0;
  for (const q of ['nguyen', 'ANH', `thianh-${t}`]) {
    await box.fill(q);
    await expect(bodyRows(page)).toHaveCount(1);
    await expect(bodyRows(page).first()).toContainText(anh.name);
    await expect(page.getByRole('table')).not.toContainText(other.name);
    await evidence(page, 'TC-046', ++n);
  }
  await ctx.close();
});
