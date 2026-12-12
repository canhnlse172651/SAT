import { expect, test } from '@playwright/test';
import {
  ensureClass,
  ensureCurriculum,
  hvId,
  hvPage,
  lanPage,
  onlyInClasses,
  shot,
  student,
} from './helpers';

test('TC015 [001:AC-13.1] [001:AC-13.2] [003:AC-8.1] [003:AC-6.1] [003:AC-20.3] Xóa HV chưa có bài nộp (thuộc 2 lớp) → hộp thoại nêu số lớp; HV biến mất khỏi T04 tab Học viên, Thành viên S02 của bạn cùng lớp và sĩ số T02; phiên HV kết thúc; email dùng lại được', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-B5');
  const anh = await student(lan, 'Đỗ Ngọc Anh', 'b.do.ngoc.anh@sat.dev', { activate: true });
  const h1 = await hvId(lan, 1);
  const h3 = await hvId(lan, 3);
  const B5 = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-B5 Sáng',
      curriculumId: g.id,
      studentIds: [h1, h3, anh.id],
      startDate: '2026-10-20',
    })
  ).id;
  const B5b = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-B5b Sáng',
      curriculumId: g.id,
      studentIds: [h1, anh.id],
      startDate: '2026-10-20',
    })
  ).id;
  await onlyInClasses(lan, browser, anh.id, [B5, B5b]);
  const { page: anhPage } = await hvPage(browser, anh.id);
  await anhPage.goto(`/hv/lop/${B5}`);
  await expect(anhPage.getByText('Lớp HSK1-B5 Sáng').first()).toBeVisible();

  // 1. Xóa Đỗ Ngọc Anh.
  await lan.goto('/gv/hoc-vien');
  await lan.getByLabel('Tìm học viên').fill('b.do.ngoc.anh');
  await lan.getByRole('button', { name: 'Xóa Đỗ Ngọc Anh' }).click();
  const dlg = lan.getByRole('alertdialog');
  await expect.soft(dlg).toContainText('Xóa học viên?');
  await expect.soft(dlg).toContainText('Đỗ Ngọc Anh');
  await expect.soft(dlg).toContainText('b.do.ngoc.anh@sat.dev');
  await expect.soft(dlg).toContainText('đang tham gia 2 lớp.');
  await expect.soft(dlg).toContainText('Thao tác này không thể hoàn tác.');
  await shot(lan, 'TC015', 1);
  // 2. Xóa.
  await dlg.getByRole('button', { name: 'Xóa', exact: true }).click();
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'b.do.ngoc.anh@sat.dev' }))
    .toHaveCount(0);
  await shot(lan, 'TC015', 2);

  // 3. T02 sĩ số + T04 tabs.
  await lan.goto('/gv/lop-hoc');
  await lan
    .getByRole('group', { name: 'Lọc theo trạng thái' })
    .getByRole('button', { name: /^Tất cả/ })
    .click();
  await lan.getByLabel('Tìm theo tên lớp').fill('Lớp HSK1-B5');
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'Lớp HSK1-B5 Sáng' }))
    .toContainText('2/100');
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'Lớp HSK1-B5b Sáng' }))
    .toContainText('1/100');
  await shot(lan, 'TC015', '3a');
  for (const [id, n] of [
    [B5, '2/100'],
    [B5b, '1/100'],
  ] as const) {
    await lan.goto(`/gv/lop-hoc/${id}?tab=hoc-vien`);
    await expect
      .soft(lan.getByRole('tabpanel').getByText(`Sĩ số ${n}`, { exact: true }))
      .toBeVisible();
    await expect.soft(lan.getByRole('row').filter({ hasText: 'Đỗ Ngọc Anh' })).toHaveCount(0);
  }
  await shot(lan, 'TC015', '3b');

  // 4. Her session ends.
  await anhPage.reload();
  await expect.soft(anhPage).toHaveURL(/\/dang-nhap/, { timeout: 10_000 });
  await shot(anhPage, 'TC015', 4);

  // 5. hv1 Thành viên.
  const { page: hv1 } = await hvPage(browser, h1);
  await hv1.goto(`/hv/lop/${B5}?xem=thanh-vien`);
  await expect.soft(hv1.getByRole('heading', { name: /Thành viên \(\d+\)/ })).toBeVisible();
  await expect.soft(hv1.getByText('Đỗ Ngọc Anh')).toHaveCount(0);
  await shot(hv1, 'TC015', 5);

  // 6. Same e-mail again.
  await lan.goto('/gv/hoc-vien');
  await lan.getByRole('button', { name: 'Thêm học viên' }).first().click();
  const t12 = lan.getByRole('dialog', { name: 'Thêm học viên' });
  await t12.getByLabel('Họ tên').fill('Đỗ Ngọc Anh');
  await t12.getByLabel('Email').fill('b.do.ngoc.anh@sat.dev');
  await t12.getByRole('button', { name: 'Thêm học viên' }).click();
  await expect.soft(t12.getByText('Email này đã được sử dụng.')).toHaveCount(0);
  await t12.getByRole('button', { name: 'Đóng', exact: true }).last().click();
  await lan.getByLabel('Tìm học viên').fill('b.do.ngoc.anh');
  const row = lan.getByRole('row').filter({ hasText: 'b.do.ngoc.anh@sat.dev' });
  await expect.soft(row).toContainText('Chưa kích hoạt');
  await expect.soft(row.locator('td.r.num')).toHaveText('0');
  await shot(lan, 'TC015', '6a');
  await lan.goto(`/gv/lop-hoc/${B5}?tab=hoc-vien`);
  await expect.soft(lan.getByRole('row').filter({ hasText: 'Đỗ Ngọc Anh' })).toHaveCount(0);
  await shot(lan, 'TC015', '6b');
});
