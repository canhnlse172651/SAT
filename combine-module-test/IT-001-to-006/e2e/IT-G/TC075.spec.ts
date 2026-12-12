import { expect, test } from '@playwright/test';
import {
  T11,
  T16,
  chooseExam,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  newStudent,
  reloginGv,
  scheduledExam,
  shot,
  startExamOnScreen,
  t11Action,
  t11Row,
  t16Row,
  useCleanup,
} from './helpers';

useCleanup();

const BLOCKED =
  'Học viên đã có bài nộp nên không thể xóa để giữ kết quả học tập. Bạn có thể khóa tài khoản thay thế.';
const EXAM = 'Kiểm tra giữa kỳ HSK1 IT-G05';

test('TC075 [001:AC-13.3] [006:AC-11.2] [006:AC-12.1] [006:AC-15.2] Xóa HV chỉ có bài nộp bài thi (nộp thủ công / nộp tự động đã settle) → đều bị chặn như có bài nộp', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const hai = await newStudent(gv, 'Vũ Hải', 'g.vu.hai@sat.dev');
  const khoa = await newStudent(gv, 'Trịnh Khoa', 'g.trinh.khoa@sat.dev');
  const g = await curriculum(gv, 'G05');
  const cls = await newClass(gv, g.cur, [hai.id, khoa.id], 'Lớp HSK1-G05 Sáng');
  const ex = await scheduledExam(gv, {
    name: EXAM,
    classIds: [cls.id],
    opensAt: '2026-10-31T09:00:00',
    dur: 45,
    closesAt: '2026-10-31T11:00:00',
  });

  // 1. 09:00:30 31/10: Vũ Hải takes the exam and submits.
  await clockTo(gv, '2026-10-31T09:00:30');
  const hvHai = await hvPage(browser, hai.id);
  await startExamOnScreen(hvHai, EXAM);
  await chooseExam(hvHai, 'Xin chào');
  await expect(hvHai.getByText(/^Đã lưu lúc/)).toBeVisible();
  await hvHai.getByRole('button', { name: 'Nộp bài' }).click();
  await hvHai.getByRole('alertdialog').getByRole('button', { name: 'Nộp bài' }).click();
  await expect(hvHai.getByLabel('50/100')).toBeVisible();
  await expect(hvHai.getByText('1 / 2 điểm')).toBeVisible();
  await shot(hvHai, 'TC075', 1);

  // 2. Trịnh Khoa starts, answers Câu 1, waits for "Đã lưu lúc …" and closes the tab.
  const hvKhoa = await hvPage(browser, khoa.id);
  await startExamOnScreen(hvKhoa, EXAM);
  await chooseExam(hvKhoa, 'Xin chào');
  await expect(hvKhoa.getByText(/^Đã lưu lúc \d\d:\d\d:\d\d/)).toBeVisible();
  await shot(hvKhoa, 'TC075', 2);
  await hvKhoa.close();

  // 3. 09:46:00 (> 10 s after the end 09:45:30); GV opens T16.
  await clockTo(gv, '2026-10-31T09:46:00');
  await reloginGv(gv);
  await gv.goto(T16(ex.id, cls.id));
  await expect(t16Row(gv, hai.id)).toContainText('Đã nộp');
  await expect(t16Row(gv, hai.id)).toContainText('50/100');
  await expect(t16Row(gv, khoa.id)).toContainText('Đã nộp');
  await expect(t16Row(gv, khoa.id)).toContainText('50/100');
  await expect(t16Row(gv, khoa.id)).toContainText('Nộp tự động');
  await shot(gv, 'TC075', 3);

  // 4. T11: delete Vũ Hải.
  await gv.goto(T11);
  await t11Action(gv, 'Xóa', 'Vũ Hải');
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Xóa' }).click();
  let dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText(BLOCKED);
  await expect(dlg.getByRole('button', { name: 'Khóa tài khoản' })).toBeVisible();
  await shot(gv, 'TC075', 4);
  await dlg.getByRole('button', { name: 'Đóng' }).click();

  // 5. Delete Trịnh Khoa.
  await t11Action(gv, 'Xóa', 'Trịnh Khoa');
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Xóa' }).click();
  dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText(BLOCKED);
  await expect(dlg.getByRole('button', { name: 'Khóa tài khoản' })).toBeVisible();
  await shot(gv, 'TC075', 5);
  await dlg.getByRole('button', { name: 'Đóng' }).click();
  await expect(t11Row(gv, 'Vũ Hải')).toBeVisible();
  await expect(t11Row(gv, 'Trịnh Khoa')).toBeVisible();
  await gv.goto(T16(ex.id, cls.id));
  await expect(t16Row(gv, hai.id)).toBeVisible();
  await expect(t16Row(gv, khoa.id)).toBeVisible();
  await shot(gv, 'TC075', '5b');
});
