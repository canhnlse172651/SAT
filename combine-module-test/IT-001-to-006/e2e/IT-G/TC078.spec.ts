import { expect, test } from '@playwright/test';
import {
  T04,
  T22,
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
  useCleanup,
} from './helpers';

useCleanup();

const LOCKED = 'Không thể xóa lớp đã có bài nộp của học viên.';
const EXAM = 'Kiểm tra giữa kỳ HSK1 IT-G08';
const CLASS = 'Lớp HSK1-G08 Sáng';

test('TC078 [003:AC-11.3] [003:AC-11.4] [006:AC-12.1] [003:AC-11.5] Regression BUG-006-settle: lượt thi quá giờ kết thúc chưa settle là bài nộp duy nhất của lớp → "Xóa lớp" phải bị chặn "Không thể xóa lớp đã có bài nộp của học viên."', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const chi = await newStudent(gv, 'Mai Chi', 'g.mai.chi@sat.dev');
  const g = await curriculum(gv, 'G08');
  const cls = await newClass(gv, g.cur, [chi.id], CLASS);
  const ex = await scheduledExam(gv, {
    name: EXAM,
    classIds: [cls.id],
    opensAt: '2026-10-31T09:00:00',
    dur: 30,
    closesAt: '2026-10-31T12:00:00',
  });

  // 1. 09:00:30: Mai Chi starts, answers Câu 1, "Đã lưu lúc …", closes the tab.
  await clockTo(gv, '2026-10-31T09:00:30');
  const hv = await hvPage(browser, chi.id);
  await startExamOnScreen(hv, EXAM);
  await chooseExam(hv, 'Xin chào');
  await expect(hv.getByText(/^Đã lưu lúc \d\d:\d\d:\d\d/)).toBeVisible();
  await shot(hv, 'TC078', 1);
  await hv.close();

  // 2. 09:31:00; no exam screen; T02 then T04.
  await clockTo(gv, '2026-10-31T09:31:00');
  await reloginGv(gv);
  await gv.goto('/gv/lop-hoc');
  await gv.getByRole('link', { name: CLASS }).first().click();
  await expect(gv).toHaveURL(new RegExp(`${T04(cls.id)}`));
  const del = gv.getByRole('button', { name: 'Xóa lớp' });
  await expect(del).toBeVisible();
  await shot(gv, 'TC078', 2);
  const disabled = await del.isDisabled();
  await expect.soft(del, '"Xóa lớp" disabled').toBeDisabled();
  await expect.soft(gv.getByText(LOCKED), 'hint under "Xóa lớp"').toBeVisible();

  // 3. If the button can be pressed: confirm.
  if (!disabled) {
    await del.click();
    await gv.getByRole('alertdialog').getByRole('button', { name: 'Xóa lớp' }).click();
    await gv.waitForTimeout(1500);
    await shot(gv, 'TC078', 3);
    await expect.soft(gv.getByText(LOCKED), 'refusal after confirming').toBeVisible();
  }

  // 4. T02 and T22.
  await gv.goto('/gv/lop-hoc');
  await gv.waitForTimeout(1000);
  await shot(gv, 'TC078', 4);
  await expect
    .soft(gv.getByRole('link', { name: CLASS }), 'T02 still lists the class')
    .toHaveCount(1);
  await gv.goto(T22(ex.id));
  await expect(gv.getByLabel('Tên bài thi').or(gv.getByText(EXAM)).first()).toBeVisible();
  await gv.waitForTimeout(1000);
  await shot(gv, 'TC078', '4b');
  await expect(gv.getByText(CLASS), 'T22 "Lớp được giao" still lists the class').toBeVisible();
});
