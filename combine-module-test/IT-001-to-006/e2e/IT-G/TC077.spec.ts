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
const EXAM = 'Kiểm tra giữa kỳ HSK1 IT-G07';

test('TC077 [001:AC-13.3] [006:AC-12.1] [006:AC-12.2] [006:AC-15.2] Regression BUG-006-settle: lượt thi đã quá giờ kết thúc nhưng chưa ai mở màn bài thi (chưa settle) → GV xóa HV phải bị chặn như đã có bài nộp', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const tam = await newStudent(gv, 'Hồ Tâm', 'g.ho.tam@sat.dev');
  const g = await curriculum(gv, 'G07');
  const cls = await newClass(gv, g.cur, [tam.id], 'Lớp HSK1-G07 Sáng');
  const ex = await scheduledExam(gv, {
    name: EXAM,
    classIds: [cls.id],
    opensAt: '2026-10-31T09:00:00',
    dur: 30,
    closesAt: '2026-10-31T12:00:00',
  });

  // 1. 09:00:30: Hồ Tâm starts, answers Câu 1, "Đã lưu lúc …", closes the tab.
  await clockTo(gv, '2026-10-31T09:00:30');
  const hv = await hvPage(browser, tam.id);
  await startExamOnScreen(hv, EXAM);
  await expect(hv.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  await chooseExam(hv, 'Xin chào');
  await expect(hv.getByText(/^Đã lưu lúc \d\d:\d\d:\d\d/)).toBeVisible();
  await shot(hv, 'TC077', 1);
  await hv.close();

  // 2. 09:31:00 (> 10 s after the end 09:30:30, before the close 12:00); no exam screen is opened; GV opens T11 directly.
  await clockTo(gv, '2026-10-31T09:31:00');
  await reloginGv(gv);
  await gv.goto(T11);
  await expect(t11Row(gv, 'Hồ Tâm')).toContainText('Đã kích hoạt');
  await shot(gv, 'TC077', 2);

  // 3. "Xóa Hồ Tâm" → confirm: must be refused like a submission.
  await t11Action(gv, 'Xóa', 'Hồ Tâm');
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Xóa' }).click();
  await gv.waitForTimeout(1500);
  await shot(gv, 'TC077', 3);
  await expect
    .soft(gv.getByRole('alertdialog'), 'refusal "Học viên đã có bài nộp…"')
    .toContainText(BLOCKED);
  await expect.soft(t11Row(gv, 'Hồ Tâm'), 'Hồ Tâm still listed on T11').toHaveCount(1);

  // 4. T16 of the exam.
  await gv.goto(T16(ex.id, cls.id));
  await expect(
    gv.getByRole('heading', { name: EXAM }).or(gv.getByText(EXAM)).first(),
  ).toBeVisible();
  await gv.waitForTimeout(1000);
  await shot(gv, 'TC077', 4);
  await expect(t16Row(gv, tam.id), 'Hồ Tâm on T16').toContainText('Đã nộp');
  await expect(t16Row(gv, tam.id)).toContainText('50/100');
  await expect(t16Row(gv, tam.id)).toContainText('Nộp tự động');
});
