import { expect, test } from '@playwright/test';
import {
  ensureClass,
  ensureCurriculum,
  hvId,
  lanPage,
  loginUi,
  newPage,
  outbox,
  shot,
  studentsXlsx,
} from './helpers';

const HV = [
  ['Lê Thu Hà', 'b.le.thu.ha@sat.dev'],
  ['Phạm Quốc Huy', 'b.pham.quoc.huy@sat.dev'],
  ['Đỗ Ngọc Anh', 'b.do.ngoc.anh@sat.dev'],
] as [string, string][];

test('TC012 [001:AC-10.1] [001:AC-10.2] [001:AC-7.2] [001:AC-7.3] [003:AC-8.2] [003:AC-8.3] [001:AC-11.1] Import Excel 3 HV → "Kích hoạt" hàng loạt ở T11 → thêm cả 3 vào lớp ở T04 tab Học viên → T11 cột "Số lớp" và S01 của HV cập nhật', async ({
  browser,
}) => {
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-B2');
  const L = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-B2 Sáng',
      curriculumId: g.id,
      studentIds: [await hvId(lan, 1)],
      startDate: '2026-10-20',
    })
  ).id;

  // 1. Import Excel.
  await lan.goto('/gv/hoc-vien');
  await lan.getByRole('button', { name: 'Import Excel' }).click();
  const t12 = lan.getByRole('dialog', { name: 'Thêm học viên' });
  await t12.getByLabel('Chọn tệp Excel').setInputFiles({
    name: 'hv-it-b2.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: studentsXlsx(HV),
  });
  await t12.getByRole('button', { name: 'Nhập 3 học viên hợp lệ' }).click();
  await expect
    .soft(
      t12.getByText(
        'Đã thêm 3 học viên ở trạng thái Chưa kích hoạt. Học viên chỉ đăng nhập được sau khi bạn bấm Kích hoạt ở danh sách học viên.',
      ),
    )
    .toBeVisible();
  await shot(lan, 'TC012', '1a');
  await t12.getByRole('button', { name: 'Đóng', exact: true }).last().click();
  const rows = lan.getByRole('table').getByRole('row').filter({ hasText: '@' });
  const top3 = (await rows.allInnerTexts()).slice(0, 3).join('\n');
  for (const [name, email] of HV) {
    expect.soft(top3).toContain(name);
    const r = rows.filter({ hasText: email });
    await expect.soft(r).toContainText('Chưa kích hoạt');
    await expect.soft(r.locator('td.r.num')).toHaveText('0');
  }
  await shot(lan, 'TC012', '1b');

  // 2. Bulk activate.
  for (const [name] of HV) await lan.getByRole('checkbox', { name: `Chọn ${name}` }).check();
  await lan
    .getByRole('region', { name: 'Thao tác hàng loạt' })
    .getByRole('button', { name: 'Kích hoạt' })
    .click();
  const dlg = lan.getByRole('alertdialog');
  await expect
    .soft(dlg)
    .toContainText(
      'Kích hoạt 3 học viên? Hệ thống sẽ tạo tài khoản và gửi email đăng nhập tới từng học viên.',
    );
  await shot(lan, 'TC012', '2a');
  await dlg.getByRole('button', { name: 'Kích hoạt' }).click();
  await expect
    .soft(lan.getByText('Kích hoạt xong: 3 đã gửi email, 0 gửi email thất bại, 0 bỏ qua.'))
    .toBeVisible({ timeout: 30_000 });
  for (const [, email] of HV)
    await expect
      .soft(rows.filter({ hasText: email }))
      .toContainText('Đã kích hoạt', { timeout: 30_000 });
  await shot(lan, 'TC012', '2b');

  // 3. T04 tab Học viên → Thêm học viên (3).
  await lan.goto(`/gv/lop-hoc/${L}?tab=hoc-vien`);
  await lan.getByRole('tabpanel').getByRole('button', { name: 'Thêm học viên' }).click();
  const add = lan.getByRole('dialog', { name: 'Thêm học viên' });
  const list = add.getByRole('group', { name: 'Học viên trong workspace' });
  await expect.soft(list.getByRole('checkbox', { name: 'Học viên Một' })).toBeDisabled();
  await expect
    .soft(list.locator('.cls-pick-row').filter({ hasText: 'Học viên Một' }))
    .toContainText('Đã trong lớp');
  for (const [name] of HV) {
    await add.getByLabel('Tìm học viên').fill(name);
    const r = list.locator('.cls-pick-row').filter({ hasText: name });
    await expect
      .soft(r)
      .not.toContainText(/Đã kích hoạt|Chưa kích hoạt|Gửi email thất bại|Đã khóa/);
    await list.getByRole('checkbox', { name }).check();
  }
  await shot(lan, 'TC012', '3a');
  await add.getByRole('button', { name: 'Thêm (3)' }).click();
  await expect.soft(lan.getByText('Đã thêm 3 học viên vào lớp', { exact: true })).toBeVisible();
  await expect
    .soft(lan.getByRole('tabpanel').getByText('Sĩ số 4/100', { exact: true }))
    .toBeVisible();
  for (const [name] of HV)
    await expect.soft(lan.getByRole('row').filter({ hasText: name })).toContainText('30/10/2026');
  await shot(lan, 'TC012', '3b');

  // 4. T11 Số lớp = 1.
  await lan.goto('/gv/hoc-vien');
  for (const [, email] of HV)
    await expect.soft(rows.filter({ hasText: email }).locator('td.r.num')).toHaveText('1');
  await shot(lan, 'TC012', 4);

  // 5. Lê Thu Hà signs in with the e-mailed password.
  const mail = (await outbox(lan, 'b.le.thu.ha@sat.dev', 'activation'))[0];
  const pw = /Mật khẩu:\s*(\S+)/.exec(mail?.text ?? '')?.[1] ?? '';
  const { page: hv } = await newPage(browser, { width: 390, height: 844 });
  await hv.goto('/dang-nhap');
  await loginUi(hv, 'b.le.thu.ha@sat.dev', pw);
  await expect.soft(hv).toHaveURL(/\/hv$/);
  await expect.soft(hv.getByRole('link', { name: /Lớp HSK1-B2 Sáng/ })).toBeVisible();
  await shot(hv, 'TC012', 5);
});
