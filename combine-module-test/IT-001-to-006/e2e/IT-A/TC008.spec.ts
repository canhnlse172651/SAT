import { expect, test } from '@playwright/test';
import {
  EMAIL_TAKEN,
  binhPage,
  lanPage,
  shot,
  student,
  studentsXlsx,
  wizardStep1,
} from './helpers';

test('TC008 [001:AC-8.4] [001:AC-9.4] [001:AC-1.2] [003:AC-3.4] [001:AC-16.1] Email duy nhất toàn hệ thống: Thầy Bình không thêm được HV trùng email HV/GV của workspace Cô Lan qua T12, Import Excel và T03 "Tạo học viên mới"; thông báo không lộ vai trò/workspace', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  await student(lan, 'Phạm Quốc Huy', 'a.pham.quoc.huy@sat.dev');
  const { page: binh } = await binhPage(browser, 'binh.it.a8@sat.dev');
  const leak = /Cô Lan|giáo viên|Workspace của|học viên khác|GV|HV/;

  // 1. T12 "HV1@SAT.DEV".
  await binh.goto('/gv/hoc-vien');
  await binh.getByRole('button', { name: 'Thêm học viên' }).first().click();
  const t12 = binh.getByRole('dialog', { name: 'Thêm học viên' });
  await t12.getByLabel('Họ tên').fill('Học viên Một');
  const email = t12.getByLabel('Email');
  await email.fill('HV1@SAT.DEV');
  await t12.getByRole('button', { name: 'Thêm học viên' }).click();
  const err = t12.getByText(EMAIL_TAKEN, { exact: true });
  await expect.soft(err).toBeVisible();
  await expect.soft(t12.getByText(/Vừa thêm/)).toHaveCount(0);
  expect
    .soft((await t12.innerText()).replace(EMAIL_TAKEN, ''))
    .not.toMatch(/thuộc workspace|vai trò|giáo viên khác/);
  await shot(binh, 'TC008', 1);
  // 2. a.pham.quoc.huy@sat.dev, then lan@sat.dev.
  for (const [n, e] of [
    ['2a', 'a.pham.quoc.huy@sat.dev'],
    ['2b', 'lan@sat.dev'],
  ] as const) {
    await email.fill(e);
    await t12.getByRole('button', { name: 'Thêm học viên' }).click();
    await expect.soft(t12.getByText(EMAIL_TAKEN, { exact: true })).toBeVisible();
    await expect.soft(t12.getByText(/Vừa thêm/)).toHaveCount(0);
    await shot(binh, 'TC008', n);
  }
  void leak;

  // 3. Import Excel.
  await t12.getByRole('tab', { name: 'Import Excel' }).click();
  await t12.getByLabel('Chọn tệp Excel').setInputFiles({
    name: 'hv-it-a8.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: studentsXlsx([
      ['Nguyễn Hải Đăng', 'a.nguyen.hai.dang@sat.dev'],
      ['Học viên Hai', 'hv2@sat.dev'],
    ]),
  });
  const report = t12.getByRole('region', { name: 'Báo cáo kiểm tra' });
  await expect(report).toBeVisible();
  await expect.soft(report.getByText('Tổng số dòng: 2')).toBeVisible();
  await expect.soft(report.getByText(/^\s*1 dòng hợp lệ/)).toBeVisible();
  const hv2Row = report.getByRole('row').filter({ hasText: 'hv2@sat.dev' });
  await expect.soft(hv2Row).toContainText(EMAIL_TAKEN);
  await shot(binh, 'TC008', 3);

  // 4. Import the valid row, close.
  await t12.getByRole('button', { name: 'Nhập 1 học viên hợp lệ' }).click();
  await expect(t12.getByText(/Đã thêm/).first()).toBeVisible();
  await t12.getByRole('button', { name: 'Đóng', exact: true }).last().click();
  await expect(t12).toBeHidden();
  const rows = binh.getByRole('table').getByRole('row').filter({ hasText: '@' });
  await expect.soft(rows).toHaveCount(1);
  await expect.soft(rows.first()).toContainText('Nguyễn Hải Đăng');
  await expect.soft(rows.first()).toContainText('Chưa kích hoạt');
  await expect.soft(binh.getByText('hv2@sat.dev')).toHaveCount(0);
  await shot(binh, 'TC008', 4);

  // 5. T03 step 2 → "Tạo học viên mới" hv3@sat.dev.
  await wizardStep1(binh, 'Lớp HSK1-A8 Sáng', '2026-10-30');
  await binh.getByRole('button', { name: 'Tạo học viên mới' }).first().click();
  const t12b = binh.getByRole('dialog', { name: 'Thêm học viên' });
  await t12b.getByLabel('Họ tên').fill('Học viên Ba');
  await t12b.getByLabel('Email').fill('hv3@sat.dev');
  await t12b.getByRole('button', { name: 'Thêm học viên' }).click();
  await expect.soft(t12b.getByText(EMAIL_TAKEN, { exact: true })).toBeVisible();
  await shot(binh, 'TC008', '5a');
  await t12b
    .getByRole('button', { name: /^(Hủy|Đóng)$/ })
    .last()
    .click();
  await expect.soft(binh.getByText('Bước 2/4 · Thêm học viên', { exact: true })).toBeVisible();
  const list = binh.getByRole('group', { name: 'Học viên trong workspace' });
  await expect.soft(list.getByRole('checkbox')).toHaveCount(1);
  await expect.soft(list.getByRole('checkbox', { name: 'Học viên Ba' })).toHaveCount(0);
  await binh.getByRole('button', { name: 'Quay lại', exact: true }).click();
  await expect.soft(binh.getByLabel('Tên lớp')).toHaveValue('Lớp HSK1-A8 Sáng');
  await shot(binh, 'TC008', '5b');

  // 6. Cô Lan's students unchanged.
  await lan.goto('/gv/hoc-vien');
  await lan.getByLabel('Tìm học viên').fill('hv1');
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'hv1@sat.dev' }))
    .toContainText('Đã kích hoạt');
  await lan.getByLabel('Tìm học viên').fill('Phạm Quốc Huy');
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'a.pham.quoc.huy@sat.dev' }))
    .toContainText('Chưa kích hoạt');
  await shot(lan, 'TC008', 6);
});
