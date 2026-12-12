import { expect, test } from '@playwright/test';
import {
  T04,
  clockTo,
  curriculum,
  ensureGv,
  gvPage,
  hvPage,
  newClass,
  pick,
  scheduledExam,
  seedHv,
  shot,
  startOnScreen,
  submitOnScreen,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

const LOCKED = 'Không thể xóa lớp đã có bài nộp của học viên.';

test('TC091 [003:AC-11.3] [003:AC-8.6] [006:AC-11.2] [003:AC-8.5] Lớp chỉ có bài nộp bài thi (kể cả của HV đã bị gỡ) → "Xóa lớp" bị vô hiệu "Không thể xóa lớp đã có bài nộp của học viên."', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H10');
  const sang = await newClass(gv, 'Lớp HSK1-H10 Sáng', cur, [ids.hv1]);
  await newClass(gv, 'Lớp HSK1-H10 Chiều', cur, []);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H10';
  await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });

  // 1. 09:05 — hv1 takes the exam: Câu 1 "Xin chào", "Nộp bài" ×2.
  await clockTo(gv, vn('2026-10-31', '09:05:00'));
  const hv = (await hvPage(browser, ids.hv1)).page;
  await startOnScreen(hv, NAME);
  await pick(hv, 1, 'Xin chào');
  await submitOnScreen(hv);
  await expect(hv.getByLabel('50/100')).toBeVisible();
  await shot(hv, 'TC091', 1);

  // 2. GV T04.
  await ensureGv(gv);
  await gv.goto(T04(sang.id));
  await expect(gv.getByRole('button', { name: 'Xóa lớp' })).toBeDisabled();
  await expect(gv.getByText(LOCKED, { exact: true })).toBeVisible();
  await shot(gv, 'TC091', 2);

  // 3. Tab Học viên → "Gỡ khỏi lớp" Học viên Một, confirm.
  await gv.getByRole('tab', { name: /Học viên/ }).click();
  await gv.getByRole('button', { name: 'Gỡ khỏi lớp: Học viên Một' }).click();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Gỡ khỏi lớp' }).click();
  await expect(gv.getByRole('tabpanel').getByText('Học viên Một')).toHaveCount(0);
  await expect(gv.getByRole('tabpanel').getByText('Sĩ số 0/100', { exact: true })).toBeVisible();
  await shot(gv, 'TC091', 3);

  // 4. Back to the head of T04.
  await gv.goto(T04(sang.id));
  await expect(gv.getByRole('button', { name: 'Xóa lớp' })).toBeDisabled();
  await expect(gv.getByText(LOCKED, { exact: true })).toBeVisible();
  await shot(gv, 'TC091', 4);
});
