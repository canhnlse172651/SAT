import { expect, test } from '@playwright/test';
import {
  B1,
  S07,
  T22,
  advanceClock,
  api,
  boardRows,
  curriculum,
  doExamUI,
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
  pin,
  rankingSeg,
  refresh,
  resetClock,
  s08Score,
  seeded,
  settle,
  shot,
} from './helpers';

itHooks();

test('TC119 [008:AC-1.12] [008:AC-2.7] [006:AC-13.4] [006:AC-5.3] [006:AC-7.1] GV thêm lớp Chiều vào bài thi sau khi hv1 đã thi ở lớp Sáng → cùng 80/100 được tính ở cả hai lớp, S07 chỉ một bài thi', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J24', [{ name: B1.name, sets: B1.sets }]);
  const sang = await newClass(gv, 'Lớp HSK1-J24 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  const chieu = await newClass(gv, 'Lớp HSK1-J24 Chiều', cur.cur, [ids.hv1, ids.hv3]);
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J24',
    classIds: [sang],
    opensAt: '2026-10-30 09:05',
    dur: 45,
    closesAt: '2026-10-30 21:00',
  });
  await advanceClock(gv, 5 * 60_000);

  // 1. hv1 S07 → S08: A, A, B, A → 8/10.
  const hv1 = await hvPage(browser, ids.hv1);
  await doExamUI(hv1, ex, 'AABA');
  await expect(s08Score(hv1)).toHaveText('80/100');
  await shot(hv1, 'TC119', 1);

  // 2. hv1 S09 → Chiều → "Điểm của tôi".
  await openS09(hv1, chieu);
  await myScore(hv1);
  await expect(hv1.getByText('Lớp chưa có bài thi nào.', { exact: true })).toBeVisible();
  await expectSummary(hv1, { score: '0,0', rank: 'Chưa có hạng' });
  await shot(hv1, 'TC119', 2);

  // 3. T22: add "Lớp HSK1-J24 Chiều", "Lưu thay đổi".
  await gv.goto(T22(ex.id));
  await gv.getByRole('button', { name: 'Chọn lớp…' }).click();
  await gv
    .getByRole('group', { name: 'Chọn lớp được giao' })
    .getByText('Lớp HSK1-J24 Chiều')
    .click();
  await gv.keyboard.press('Escape');
  await gv.getByRole('button', { name: 'Lưu thay đổi' }).click();
  await expect
    .poll(async () => ((await api(gv, 'GET', `/api/exams/${ex.id}`)).classIds as string[]).sort())
    .toEqual([sang, chieu].sort());
  await expect(gv.getByRole('button', { name: 'Bỏ lớp Lớp HSK1-J24 Chiều' })).toBeVisible();
  await expect(gv.getByRole('button', { name: 'Bỏ lớp Lớp HSK1-J24 Sáng' })).toBeVisible();
  await shot(gv, 'TC119', 3);

  // 4. hv1 "Làm mới" on Chiều, then Sáng.
  await refresh(hv1);
  await expectRow(
    examRow(hv1, ex.name),
    ['Đóng 21:00 30/10/2026', 'Đã có điểm', '8/10 · 80%'],
    '80/100',
  );
  await expectSummary(hv1, { avgExam: '80,0', nExam: 1, score: '56,0' });
  await shot(hv1, 'TC119', 4);
  await hv1.getByRole('combobox', { name: 'Chọn lớp' }).selectOption(sang);
  await settle(hv1);
  await myScore(hv1);
  await expectRow(examRow(hv1, ex.name), ['Đã có điểm'], '80/100');
  await expectSummary(hv1, { score: '56,0' });

  // 5. hv1 S07.
  await hv1.goto(S07);
  await expect(examCard(hv1, ex.name)).toHaveCount(1);
  await expect(examCard(hv1, ex.name)).toContainText('Đã nộp');
  await expect(examCard(hv1, ex.name)).toContainText('80/100');
  await expect(examCard(hv1, ex.name).getByRole('button', { name: 'Xem kết quả' })).toBeVisible();
  await shot(hv1, 'TC119', 5);

  // 6. hv3 takes it (A, B, B, A → 6/10), S09 "Xếp hạng".
  const hv3 = await hvPage(browser, ids.hv3);
  await doExamUI(hv3, ex, 'ABBA');
  await expect(s08Score(hv3)).toHaveText('60/100');
  await openS09(hv3, chieu);
  await rankingSeg(hv3);
  expect((await boardRows(hv3)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '56,0'],
    ['2', 'Học viên Ba', '42,0'],
  ]);
  await expect(pin(hv3)).toContainText('Hạng 2/2');
  await shot(hv3, 'TC119', 6);
  await resetClock(gv);
});
