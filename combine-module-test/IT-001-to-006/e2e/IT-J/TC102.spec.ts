import { expect, test } from '@playwright/test';
import {
  B1,
  B2,
  S07,
  advanceClock,
  answerExam,
  curriculum,
  enterExam,
  examCard,
  examRow,
  expectRow,
  expectSummary,
  exam,
  gvAt,
  hvPage,
  itHooks,
  myScore,
  newClass,
  openS09,
  resetClock,
  s08Score,
  seeded,
  shot,
} from './helpers';

itHooks();

test('TC102 [008:AC-2.7] [008:AC-11.6] [008:AC-11.8] [006:AC-12.1] [006:AC-14.1] [006:AC-14.2] Bài thi nộp tự động khi hết Thời lượng (trước Giờ đóng) → S09 có điểm ngay 70/100, S08 "Nộp tự động"', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J07', [B1, B2]);
  const cls = await newClass(gv, 'Lớp HSK1-J07 Sáng', cur.cur, [ids.hv1]);
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J07',
    classIds: [cls],
    opensAt: '2026-10-30 09:05',
    dur: 45,
    closesAt: '2026-10-30 11:00',
  });
  await advanceClock(gv, 5 * 60_000);

  // 1. S07 "Vào thi" → "Bắt đầu làm bài".
  const hv1 = await hvPage(browser, ids.hv1);
  await enterExam(hv1, ex.name);
  await expect(hv1.getByText('Câu 1/4', { exact: true })).toBeVisible();
  await expect(hv1.getByRole('timer', { name: 'Thời gian còn lại' })).toBeVisible();
  await shot(hv1, 'TC102', 1);

  // 2. Câu 1 A, Câu 2 A; wait for "Đã lưu lúc HH:mm:ss", close the tab.
  await answerExam(hv1, ex, 'AA');
  await expect(hv1.getByText(/^Đã lưu lúc \d\d:\d\d:\d\d$/)).toBeVisible({ timeout: 15_000 });
  await shot(hv1, 'TC102', 2);
  const ctx = hv1.context();
  await hv1.close();

  // 3. 45 min 15 s later (before close 11:00).
  await advanceClock(gv, 2_715_000);

  // 4. Reopen the app → S09 "Điểm của tôi".
  const again = await ctx.newPage();
  await openS09(again, cls);
  await myScore(again);
  await expectRow(
    examRow(again, ex.name),
    ['Đóng 11:00 30/10/2026', 'Đã có điểm', '7/10 · 70%'],
    '70/100',
  );
  await expectSummary(again, {
    avgExam: '70,0',
    nExam: 1,
    formula: '30% × 0,0 + 70% × 70,0 = 49,0',
    rank: 'Hạng 1/1',
  });
  await expect(
    again.getByText('Lớp chưa có bài tập nào để tính điểm.', { exact: true }),
  ).toBeVisible();
  await shot(again, 'TC102', 4);

  // 5. S07 "Xem kết quả".
  await again.goto(S07);
  await examCard(again, ex.name).getByRole('button', { name: 'Xem kết quả' }).click();
  const s08 = again.locator('[data-screen="S08"]');
  await expect(s08Score(again)).toHaveText('70/100');
  await expect(s08).toContainText('7 / 10 điểm');
  await expect(s08).toContainText('Nộp tự động');
  await expect(s08).toContainText(
    'Đáp án và giải thích sẽ hiển thị sau khi bài thi đóng lúc 11:00 30/10/2026.',
  );
  await shot(again, 'TC102', 5);

  // 6.
  await resetClock(gv);
});
