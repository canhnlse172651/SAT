import { expect, test } from '@playwright/test';
import { binhPage, ensureCurriculum, lanPage, shot, student, wizardStep1 } from './helpers';

test('TC004 [001:AC-16.1] [003:AC-3.1] [003:AC-3.2] [003:AC-4.1] [003:AC-4.2] Danh sách và ô chọn của Thầy Bình (T11, T03 bước 2 và bước 3) chỉ chứa HV / giáo trình của workspace mình; Cô Lan không thấy dữ liệu của Thầy Bình', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-A');
  const { page: binh } = await binhPage(browser, 'binh.it.a4@sat.dev');
  await student(binh, 'Trần Minh', 'a.tran.minh@sat.dev');
  await ensureCurriculum(binh, 'HSK1 Giao tiếp IT-A4', [
    { name: 'Bài 1 · 你好', steps: ['Chào hỏi'] },
  ]);

  // 1. Bình T11 "hv1".
  await binh.goto('/gv/hoc-vien');
  await binh.getByLabel('Tìm học viên').fill('hv1');
  await expect
    .soft(binh.getByText('Không tìm thấy học viên phù hợp.', { exact: true }))
    .toBeVisible();
  await expect.soft(binh.getByRole('button', { name: 'Xóa bộ lọc' })).toBeVisible();
  await expect.soft(binh.getByText('hv1@sat.dev')).toHaveCount(0);
  await shot(binh, 'TC004', 1);

  // 2. T03 step 2.
  await wizardStep1(binh, 'Lớp HSK1-A4 Sáng', '2026-10-30');
  const list = binh.getByRole('group', { name: 'Học viên trong workspace' });
  await expect(list).toBeVisible();
  const rows = list.locator('.cls-pick-row');
  await expect.soft(rows).toHaveCount(1);
  await expect.soft(rows.first()).toContainText('Trần Minh');
  await expect.soft(rows.first()).toContainText('a.tran.minh@sat.dev');
  await expect.soft(rows.first()).toContainText('Chưa kích hoạt');
  await shot(binh, 'TC004', '2a');
  await binh.getByLabel('Tìm học viên').fill('Học viên');
  await expect.soft(binh.getByText(/^Không tìm thấy học viên phù hợp\.?$/)).toBeVisible();
  await expect.soft(list.getByRole('checkbox', { name: /Học viên (Một|Hai|Ba)/ })).toHaveCount(0);
  await shot(binh, 'TC004', '2b');

  // 3. Clear, choose Trần Minh, step 3 "IT-A".
  await binh.getByLabel('Tìm học viên').fill('');
  await list.getByRole('checkbox', { name: 'Trần Minh' }).check();
  await binh.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await binh.getByLabel('Tìm giáo trình').fill('IT-A');
  await expect.soft(binh.getByRole('radio', { name: /HSK1 Giao tiếp IT-A4/ })).toBeVisible();
  await expect.soft(binh.getByRole('radio')).toHaveCount(1);
  await expect.soft(binh.getByRole('radio', { name: /HSK1 Giao tiếp IT-A(?!\d)/ })).toHaveCount(0);
  await shot(binh, 'TC004', 3);

  // 4. Cô Lan: T11 "Trần Minh", T03 step 3 "IT-A4".
  await lan.goto('/gv/hoc-vien');
  await lan.getByLabel('Tìm học viên').fill('Trần Minh');
  await expect
    .soft(lan.getByText('Không tìm thấy học viên phù hợp.', { exact: true }))
    .toBeVisible();
  await shot(lan, 'TC004', '4a');
  await wizardStep1(lan, 'Lớp HSK1-A4 Sáng', '2026-10-30');
  await lan.getByRole('button', { name: 'Tiếp tục ›' }).click();
  await lan.getByLabel('Tìm giáo trình').fill('IT-A4');
  await expect.soft(lan.getByText(/^Không có giáo trình phù hợp\.?$/)).toBeVisible();
  await expect.soft(lan.getByRole('radio')).toHaveCount(0);
  await shot(lan, 'TC004', '4b');
});
