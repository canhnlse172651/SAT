import { expect, test } from '@playwright/test';
import {
  S02,
  T04,
  card,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  mcq,
  newClass,
  scheduledExam,
  seedHv,
  shot,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC093 [006:AC-16.5] [003:AC-17.8] [003:AC-16.4] [003:AC-13.5] [003:AC-13.8] Ẩn mọi section của lớp (003) không ảnh hưởng bài thi: S02 vẫn "Bài thi của lớp (1)", HV vẫn vào thi được', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const set = {
    instructions: '',
    stepId: null,
    questions: [mcq('你好?', [{ text: 'Xin chào', correct: true }, { text: 'Tạm biệt' }])],
  };
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H12', { set });
  const sang = await newClass(gv, 'Lớp HSK1-H12 Sáng', cur, [ids.hv1]);
  await newClass(gv, 'Lớp HSK1-H12 Chiều', cur, []);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H12';
  await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });

  // 1. T04 → tab Nội dung → "Ẩn cả bài" on "Bài 1 · 你好".
  await gv.goto(T04(sang.id));
  await gv.getByRole('tab', { name: 'Nội dung' }).click();
  const panel = gv.getByRole('tabpanel');
  await panel
    .getByRole('button', { name: /^Ẩn cả bài/ })
    .first()
    .click();
  const confirm = gv.getByRole('alertdialog');
  await expect(confirm).toContainText(sang.name);
  await expect(confirm).toContainText('Ẩn 2 phần của «Bài 1 · 你好» với lớp Lớp HSK1-H12 Sáng?');
  await shot(gv, 'TC093', 1);

  // 2. Confirm.
  await confirm.getByRole('button', { name: /^Ẩn/ }).click();
  await expect(gv.getByText('Đã cập nhật 2 phần', { exact: true })).toBeVisible();
  const row = panel.getByRole('row').filter({ hasText: 'Bài 1 · 你好' });
  await expect(row.getByText('Đang ẩn', { exact: true })).toHaveCount(2);
  await shot(gv, 'TC093', 2);

  // 3. 09:05 — hv1: S02.
  await clockTo(gv, vn('2026-10-31', '09:05:00'));
  const hv = (await hvPage(browser, ids.hv1)).page;
  await hv.goto(S02(sang.id));
  await expect(
    hv.getByText('Lớp chưa có bài nào. Giáo viên sẽ cập nhật nội dung sau.'),
  ).toBeVisible();
  const entry = hv.getByRole('link', { name: /Bài thi của lớp/ });
  await expect(entry).toHaveText(/Bài thi của lớp \(1\)/);
  await shot(hv, 'TC093', 3);

  // 4. "Bài thi của lớp (1)" → "Vào thi" → "Bắt đầu làm bài".
  await entry.click();
  const r = card(hv, NAME);
  await expect(r).toContainText('Đang mở · đóng lúc 11:00 31/10/2026');
  await r.getByRole('button', { name: 'Vào thi' }).click();
  await hv.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(hv.getByText('Câu 1/2', { exact: true })).toBeVisible();
  await expect(hv.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  await shot(hv, 'TC093', 4);
});
