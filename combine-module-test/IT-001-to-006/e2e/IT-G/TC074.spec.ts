import { expect, test } from '@playwright/test';
import {
  T11,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  newStudent,
  setDeadline,
  shot,
  submissionsDrawer,
  submitSet,
  t11Action,
  t11Row,
  useCleanup,
} from './helpers';

useCleanup();

const BLOCKED =
  'Học viên đã có bài nộp nên không thể xóa để giữ kết quả học tập. Bạn có thể khóa tài khoản thay thế.';

test('TC074 [001:AC-13.3] [001:AC-13.1] [005:AC-15.3] [005:AC-17.2] Xóa HV đã có bài nộp bộ bài tập (nộp thật qua S05) → bị chặn "Học viên đã có bài nộp…" kèm nút "Khóa tài khoản"', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const g = await curriculum(gv, 'G04');
  const quynh = await newStudent(gv, 'Đỗ Quỳnh', 'g.do.quynh@sat.dev');
  const cls = await newClass(gv, g.cur, [quynh.id], 'Lớp HSK1-G04 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-11-05');
  await submitSet(await hvPage(browser, quynh.id), cls.id, g.set, g.content, ['Xin chào', null]);

  // 1. T11 → "Xóa Đỗ Quỳnh".
  await gv.goto(T11);
  await t11Action(gv, 'Xóa', 'Đỗ Quỳnh');
  let dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText('Đỗ Quỳnh');
  await expect(dlg).toContainText('g.do.quynh@sat.dev');
  await expect(dlg).toContainText('đang tham gia 1 lớp');
  await expect(dlg).toContainText('Thao tác này không thể hoàn tác.');
  await shot(gv, 'TC074', 1);

  // 2. Confirm → refused.
  await dlg.getByRole('button', { name: 'Xóa' }).click();
  dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText(BLOCKED);
  await expect(dlg.getByRole('button', { name: 'Khóa tài khoản' })).toBeVisible();
  await expect(t11Row(gv, 'Đỗ Quỳnh')).toContainText('Đã kích hoạt');
  await shot(gv, 'TC074', 2);

  // 3. "Khóa tài khoản" in the notice → the lock dialog.
  await dlg.getByRole('button', { name: 'Khóa tài khoản' }).click();
  await gv.waitForTimeout(1500);
  await shot(gv, 'TC074', 3);
  dlg = gv.getByRole('alertdialog');
  // Soft: what the screen shows is recorded, the rest of the case still runs.
  await expect.soft(dlg, 'lock confirmation dialog opens').toContainText('Đỗ Quỳnh');
  await expect
    .soft(dlg, 'lock confirmation dialog opens')
    .toContainText('Học viên sẽ bị đăng xuất khỏi mọi thiết bị.');

  // 4. "Hủy", then T04 → Nội dung → "Bài nộp".
  if (
    await dlg
      .getByRole('button', { name: 'Hủy' })
      .isVisible()
      .catch(() => false)
  ) {
    await dlg.getByRole('button', { name: 'Hủy' }).click();
    await expect(t11Row(gv, 'Đỗ Quỳnh')).toContainText('Đã kích hoạt');
  } else {
    await expect
      .soft(t11Row(gv, 'Đỗ Quỳnh'), 'account not locked without confirmation')
      .toContainText('Đã kích hoạt');
    await shot(gv, 'TC074', '3b');
  }
  const drawer = await submissionsDrawer(gv, cls.id);
  await expect(drawer.getByRole('row', { name: /Đỗ Quỳnh/ })).toContainText(/1(,0)? \/ 2(,0)?/);
  await shot(gv, 'TC074', 4);
});
