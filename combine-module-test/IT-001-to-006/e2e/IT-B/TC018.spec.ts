import { expect, test } from '@playwright/test';
import {
  ORIGIN,
  addMembers,
  api,
  ensureClass,
  ensureCurriculum,
  hvId,
  lanPage,
  shot,
  student,
  studentsXlsx,
} from './helpers';

test('TC018 [003:AC-8.4] [003:AC-8.7] [001:AC-7.6] [001:AC-10.1] [001:AC-11.1] Giới hạn 100 thành viên khi thêm từ T04 (99 → 100 được, 101 bị chặn), HV Chưa kích hoạt nhập bằng Import Excel vẫn tính vào sĩ số', async ({
  browser,
}) => {
  test.setTimeout(300_000);
  const { page: lan } = await lanPage(browser);
  const g = await ensureCurriculum(lan, 'HSK1 Giao tiếp IT-B8');
  const L = (
    await ensureClass(lan, {
      name: 'Lớp HSK1-B8 Sáng',
      curriculumId: g.id,
      studentIds: [await hvId(lan, 1)],
      startDate: '2026-10-20',
    })
  ).id;
  // 98 HV through the real 001 import (hv-it-b8.xlsx), then into the class.
  const rows = Array.from({ length: 98 }, (_, i) => {
    const n = String(i + 1).padStart(3, '0');
    return [`Học viên B8 ${n}`, `b.hv${n}@sat.dev`] as [string, string];
  });
  const res = await lan.request.post('/api/students/imports', {
    headers: {
      Origin: ORIGIN,
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
    data: studentsXlsx(rows),
  });
  expect(res.status(), await res.text()).toBe(201);
  const report = await res.json();
  const added = (await api(lan, 'POST', `/students/imports/${report.importId}/confirm`)).added as {
    id: string;
  }[];
  for (let i = 0; i < added.length; i += 50)
    await addMembers(
      lan,
      L,
      added.slice(i, i + 50).map((a) => a.id),
    );
  await student(lan, 'Ngô Bảo Châu', 'b.ngo.bao.chau@sat.dev');
  await student(lan, 'Vũ Hải Yến', 'b.vu.hai.yen@sat.dev');

  // 1. T04 tab Học viên.
  await lan.goto(`/gv/lop-hoc/${L}?tab=hoc-vien`);
  const panel = lan.getByRole('tabpanel');
  await expect.soft(panel.getByText('Sĩ số 99/100', { exact: true })).toBeVisible();
  await expect.soft(lan.getByRole('row').filter({ hasText: 'Chưa kích hoạt' })).toHaveCount(98);
  await shot(lan, 'TC018', 1);

  // 2. Add 2 → blocked.
  await panel.getByRole('button', { name: 'Thêm học viên' }).click();
  const dlg = lan.getByRole('dialog', { name: 'Thêm học viên' });
  const list = dlg.getByRole('group', { name: 'Học viên trong workspace' });
  const pick = async (name: string) => {
    await dlg.getByLabel('Tìm học viên').fill(name);
    await list.getByRole('checkbox', { name }).click(); // the picker refuses a pick beyond the free seats
  };
  await pick('Ngô Bảo Châu');
  await pick('Vũ Hải Yến');
  const add2 = dlg.getByRole('button', { name: 'Thêm (2)' });
  test.info().annotations.push({ type: 'step2', description: `"Thêm (2)" buttons: ${await add2.count()}; Vũ Hải Yến ticked: ${await list.getByRole('checkbox', { name: 'Vũ Hải Yến' }).isChecked()}` });
  if ((await add2.count()) && (await add2.isEnabled())) await add2.click();
  await expect
    .soft(lan.getByText('Lớp chỉ còn chỗ cho 1 học viên (tối đa 100)').first())
    .toBeVisible();
  await shot(lan, 'TC018', 2);
  await expect.soft(panel.getByText('Sĩ số 99/100', { exact: true })).toBeVisible();

  // 3. Untick Vũ Hải Yến → Thêm (1).
  await dlg.getByLabel('Tìm học viên').fill('Vũ Hải Yến');
  const vu = list.getByRole('checkbox', { name: 'Vũ Hải Yến' });
  if (await vu.isChecked()) await vu.uncheck();
  await dlg.getByRole('button', { name: 'Thêm (1)' }).click();
  await expect.soft(lan.getByText('Đã thêm 1 học viên vào lớp', { exact: true })).toBeVisible();
  await expect.soft(panel.getByText('Sĩ số 100/100', { exact: true })).toBeVisible();
  await shot(lan, 'TC018', 3);

  // 4. Add Vũ Hải Yến to a full class.
  const addBtn = panel.getByRole('button', { name: 'Thêm học viên' });
  if (await addBtn.isEnabled()) {
    await addBtn.click();
    await pick('Vũ Hải Yến');
    const add1 = dlg.getByRole('button', { name: 'Thêm (1)' });
    if ((await add1.count()) && (await add1.isEnabled())) await add1.click();
  } else
    test
      .info()
      .annotations.push({ type: 'step4', description: '"Thêm học viên" is disabled at 100/100' });
  await expect
    .soft(lan.getByText('Lớp chỉ còn chỗ cho 0 học viên (tối đa 100)').first())
    .toBeVisible();
  await expect.soft(panel.getByText('Sĩ số 100/100', { exact: true })).toBeVisible();
  await shot(lan, 'TC018', 4);

  // 5. T02 + T11.
  await lan.goto('/gv/lop-hoc');
  await lan
    .getByRole('group', { name: 'Lọc theo trạng thái' })
    .getByRole('button', { name: /^Tất cả/ })
    .click();
  await lan.getByLabel('Tìm theo tên lớp').fill('Lớp HSK1-B8 Sáng');
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'Lớp HSK1-B8 Sáng' }))
    .toContainText('100/100');
  await shot(lan, 'TC018', '5a');
  await lan.goto('/gv/hoc-vien');
  await lan.getByLabel('Tìm học viên').fill('b.ngo.bao.chau');
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'b.ngo.bao.chau@sat.dev' }).locator('td.r.num'))
    .toHaveText('1');
  await lan.getByLabel('Tìm học viên').fill('b.vu.hai.yen');
  await expect
    .soft(lan.getByRole('row').filter({ hasText: 'b.vu.hai.yen@sat.dev' }).locator('td.r.num'))
    .toHaveText('0');
  await shot(lan, 'TC018', '5b');
});
