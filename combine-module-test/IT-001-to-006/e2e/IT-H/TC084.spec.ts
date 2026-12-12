import { expect, test } from '@playwright/test';
import {
  S07,
  S08,
  T04,
  T16,
  card,
  clockTo,
  curriculum,
  ensureGv,
  gvPage,
  hvPage,
  newClass,
  pick,
  savedLine,
  scheduledExam,
  seedHv,
  shot,
  startOnScreen,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC084 [006:AC-12.1] [006:AC-12.3] [006:AC-14.1] [006:AC-15.2] [003:AC-11.3] Hết thời lượng → lượt tự nộp ("Hết giờ — bài thi đã được nộp tự động lúc 09:45"), T16 "Nộp tự động" và lớp không còn xóa được', async ({
  browser,
}) => {
  const { page: gv } = await gvPage(browser);
  const ids = await seedHv(gv);
  const { cur } = await curriculum(gv, 'HSK1 Giao tiếp IT-H03');
  const sang = await newClass(gv, 'Lớp HSK1-H03 Sáng', cur, [ids.hv3]);
  await newClass(gv, 'Lớp HSK1-H03 Chiều', cur, []);
  const NAME = 'Kiểm tra giữa kỳ HSK1 IT-H03';
  const ex = await scheduledExam(gv, {
    name: NAME,
    classIds: [sang.id],
    opensAt: vn('2026-10-31', '09:00'),
    dur: 45,
    closesAt: vn('2026-10-31', '11:00'),
  });

  // 1. 09:00:00 — hv3 starts, answers Câu 1, waits for the save, closes the tab.
  await clockTo(gv, vn('2026-10-31', '09:00:00'));
  const first = await hvPage(browser, ids.hv3);
  await startOnScreen(first.page, NAME);
  await pick(first.page, 1, 'Xin chào');
  await expect(savedLine(first.page)).toBeVisible({ timeout: 15_000 });
  await expect(first.page.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  await shot(first.page, 'TC084', 1);
  await first.page.close();

  // 2. 09:45:30 (end of the attempt + ≥ 10 s) — hv3 opens S07.
  await clockTo(gv, vn('2026-10-31', '09:45:30'));
  const hv = (await hvPage(browser, ids.hv3)).page;
  await hv.goto(S07);
  const row = card(hv, NAME);
  await expect(row).toContainText('Đã nộp · 50/100');
  await expect(row.getByRole('button', { name: 'Xem kết quả' })).toBeVisible();
  await shot(hv, 'TC084', 2);

  // 3. S08 again: everything locked, the automatic submission notice.
  await hv.goto(S08(ex.id));
  await expect(hv.getByText('Hết giờ — bài thi đã được nộp tự động lúc 09:45')).toBeVisible();
  await expect(hv.getByText('Mọi ô trả lời đã khóa.')).toBeVisible();
  await expect(hv.getByRole('button', { name: 'Xem kết quả' })).toBeVisible();
  await expect(hv.getByRole('navigation', { name: 'Bảng số câu' })).toHaveCount(0);
  await shot(hv, 'TC084', 3);

  // 4. "Xem kết quả".
  await hv.getByRole('button', { name: 'Xem kết quả' }).click();
  await expect(hv.getByText('Đã nộp lúc 09:45 31/10/2026')).toBeVisible();
  await expect(hv.getByText('Nộp tự động')).toBeVisible();
  await expect(hv.getByLabel('50/100')).toBeVisible();
  await expect(hv.getByText('1 / 2 điểm')).toBeVisible();
  await shot(hv, 'TC084', 4);

  // 5. GV T16 of class Sáng.
  await ensureGv(gv);
  await gv.goto(T16(ex.id, sang.id));
  const r = gv.locator('tbody tr', { hasText: 'Học viên Ba' });
  await expect(r).toContainText('Đã nộp');
  await expect(r).toContainText('50/100');
  await expect(r).toContainText('Nộp tự động');
  await expect(r.locator('td').nth(4)).toHaveText(/^45 phút/);
  await shot(gv, 'TC084', 5);

  // 6. T04 of class Sáng: "Xóa lớp" disabled.
  await gv.goto(T04(sang.id));
  await expect(gv.getByRole('button', { name: 'Xóa lớp' })).toBeDisabled();
  await expect(
    gv.getByText('Không thể xóa lớp đã có bài nộp của học viên.', { exact: true }),
  ).toBeVisible();
  await shot(gv, 'TC084', 6);
});
