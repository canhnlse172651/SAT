import { expect, test } from '@playwright/test';
import { curriculumAction, ensureCurriculum, lanPage, shot, wizardToStep4 } from './helpers';

const UNAVAILABLE = 'Giáo trình đã chọn không còn khả dụng. Vui lòng chọn giáo trình khác.';

test('TC021 [003:AC-5.4] [002:AC-13.5] [002:AC-13.1] [003:AC-4.1] Giáo trình bị lưu trữ rồi một giáo trình khác bị xóa trong lúc GV đang ở T03 bước 4 (thẻ khác) → "Giáo trình đã chọn không còn khả dụng. Vui lòng chọn giáo trình khác.", không tạo lớp', async ({
  browser,
}) => {
  const { page: tab1, ctx } = await lanPage(browser);
  const c3 = await ensureCurriculum(tab1, 'HSK1 Giao tiếp IT-C3', [
    { name: 'Bài 1 · 你好', steps: ['Chào hỏi'] },
  ]);
  const c3b = await ensureCurriculum(tab1, 'HSK1 Giao tiếp IT-C3b', [
    { name: 'Bài 1 · 你好', steps: ['Chào hỏi'] },
  ]);
  const tab2 = await ctx.newPage();

  // 1. Tab 1 → step 4.
  await wizardToStep4(
    tab1,
    'Lớp HSK1-C3 Sáng',
    '2026-10-20',
    ['Học viên Một'],
    'HSK1 Giao tiếp IT-C3',
  );
  await expect.soft(tab1.getByText('Lớp HSK1-C3 Sáng', { exact: true })).toBeVisible();
  await expect.soft(tab1.getByText('Học viên Một').first()).toBeVisible();
  await expect.soft(tab1.getByText('HSK1 Giao tiếp IT-C3', { exact: true }).first()).toBeVisible();
  await shot(tab1, 'TC021', 1);

  // 2. Tab 2 archives IT-C3.
  await tab2.goto(`/gv/giao-trinh/${c3.id}`);
  await curriculumAction(tab2, 'Lưu trữ');
  const confirm = tab2.getByRole('alertdialog');
  if (await confirm.isVisible().catch(() => false))
    await confirm.getByRole('button', { name: 'Lưu trữ' }).click();
  await expect.soft(tab2.getByRole('heading', { level: 1 })).toContainText('Đã lưu trữ');
  await shot(tab2, 'TC021', 2);

  // 3. Tab 1 "Tạo lớp" → back to step 3.
  await tab1.getByRole('button', { name: 'Tạo lớp' }).click();
  await expect.soft(tab1.getByText(UNAVAILABLE).first()).toBeVisible();
  await expect.soft(tab1.getByText(/Bước 3\/4/)).toBeVisible();
  await expect.soft(tab1.getByRole('radio', { name: /HSK1 Giao tiếp IT-C3(?!b)/ })).toHaveCount(0);
  await shot(tab1, 'TC021', 3);

  // 4. Tab 1 chooses IT-C3b → step 4; tab 2 deletes IT-C3b.
  await tab1.getByLabel('Tìm giáo trình').fill('HSK1 Giao tiếp IT-C3b');
  await tab1.getByRole('radio', { name: /HSK1 Giao tiếp IT-C3b/ }).click();
  await tab1.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await tab2.goto(`/gv/giao-trinh/${c3b.id}`);
  await curriculumAction(tab2, 'Xóa giáo trình');
  await tab2.getByRole('alertdialog').getByRole('button', { name: 'Xóa giáo trình' }).click();
  await expect.soft(tab2.getByText('Đã xóa giáo trình', { exact: true })).toBeVisible();
  await shot(tab2, 'TC021', 4);

  // 5. Tab 1 "Tạo lớp" again.
  await tab1.getByRole('button', { name: 'Tạo lớp' }).click();
  await expect.soft(tab1.getByText(UNAVAILABLE).first()).toBeVisible();
  await expect.soft(tab1.getByText(/Bước 3\/4/)).toBeVisible();
  await tab1.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await expect.soft(tab1.getByRole('heading', { name: 'Đã chọn (1)' })).toBeVisible();
  await tab1.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await expect.soft(tab1.getByLabel('Tên lớp')).toHaveValue('Lớp HSK1-C3 Sáng');
  await shot(tab1, 'TC021', 5);

  // 6. No class; IT-C3 "Dùng bởi 0 lớp".
  await tab2.goto('/gv/lop-hoc');
  await tab2
    .getByRole('group', { name: 'Lọc theo trạng thái' })
    .getByRole('button', { name: /^Tất cả/ })
    .click();
  await tab2.getByLabel('Tìm theo tên lớp').fill('C3');
  await expect.soft(tab2.getByRole('row').filter({ hasText: 'Lớp HSK1-C3 Sáng' })).toHaveCount(0);
  await shot(tab2, 'TC021', '6a');
  await tab2.goto('/gv/giao-trinh');
  await tab2.getByRole('switch', { name: 'Đã lưu trữ' }).click();
  await tab2.getByLabel('Tìm giáo trình').fill('HSK1 Giao tiếp IT-C3');
  await expect
    .soft(tab2.locator('li.cur-tile').filter({ has: tab2.getByRole('link', { name: /HSK1 Giao tiếp IT-C3(?!b)/ }) }))
    .toContainText('Dùng bởi 0 lớp');
  await shot(tab2, 'TC021', '6b');
});
