import { expect, test } from '@playwright/test';
import {
  T16,
  advanceClock,
  apiSubmitSet,
  boardRows,
  curriculum,
  enterExam,
  examRow,
  expectRow,
  expectSummary,
  exam,
  gvAt,
  hvPage,
  itHooks,
  myScore,
  newClass,
  openRankingTab,
  openS09,
  rankingSeg,
  resetClock,
  s08Score,
  seeded,
  setDeadline,
  shot,
  tableRows,
} from './helpers';

itHooks();

test('TC103 [008:AC-1.9] [008:AC-1.2] [008:AC-2.7] [006:AC-11.1] [006:AC-11.2] [006:AC-13.1] Nộp bài thi trên S08 khi chưa trả lời câu nào → 0 điểm vẫn "1 bài thi được tính", 30,0 vẫn có hạng', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J08', [
    { name: 'Bài 1 · 你好', sets: [{ title: 'Bộ 1 · Chào hỏi' }] },
  ]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const cls = await newClass(gv, 'Lớp HSK1-J08 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  await setDeadline(gv, cls, s1.id, '2026-10-31');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitSet(hv1, cls, s1, 'AAAA'); // 10/10
  await apiSubmitSet(hv2, cls, s1, 'ABBB'); // 5/10
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J08',
    classIds: [cls],
    opensAt: '2026-10-30 09:05',
    dur: 45,
    closesAt: '2026-10-30 10:00',
  });
  await advanceClock(gv, 5 * 60_000);

  // 1. S07 "Vào thi" → "Bắt đầu làm bài", nothing answered, "Nộp bài".
  await enterExam(hv1, ex.name);
  await hv1.getByRole('button', { name: 'Nộp bài', exact: true }).click();
  const dlg = hv1.getByRole('alertdialog');
  await expect(dlg).toContainText('4 câu chưa hoàn thành: 1, 2, 3, 4');
  await expect(dlg).toContainText('Sau khi nộp bạn không thể làm lại.');
  await expect(dlg.getByRole('button', { name: 'Nộp bài' })).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Làm tiếp' })).toBeVisible();
  await shot(hv1, 'TC103', 1);

  // 2. Confirm.
  await dlg.getByRole('button', { name: 'Nộp bài' }).click();
  await expect(s08Score(hv1)).toHaveText('0/100', { timeout: 15_000 });
  await expect(hv1.locator('[data-screen="S08"]')).toContainText('0 / 10 điểm');
  await shot(hv1, 'TC103', 2);

  // 3. S09.
  await openS09(hv1, cls);
  await myScore(hv1);
  await expectRow(examRow(hv1, ex.name), ['Đã có điểm', '0/10 · 0%'], '0/100');
  await expectSummary(hv1, { avgExam: '0,0', nExam: 1, formula: '30% × 100,0 + 70% × 0,0 = 30,0' });
  await shot(hv1, 'TC103', 3);
  await rankingSeg(hv1);
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '30,0'],
    ['2', 'Học viên Hai', '15,0'],
  ]);

  // 4. GV T16 of class J08, then T04.
  await gv.goto(T16(ex.id, cls));
  await expect(gv.locator('[data-screen="T16"]')).toBeVisible();
  const t16 = (name: string) =>
    gv.locator('[data-screen="T16"] tbody tr', {
      has: gv.locator('.strong', { hasText: new RegExp(`^${name}$`) }),
    });
  await expect(t16('Học viên Một')).toContainText('Đã nộp');
  await expect(t16('Học viên Một')).toContainText('0/100');
  await expect(t16('Học viên Hai')).toContainText('Chưa làm');
  await shot(gv, 'TC103', 4);
  await openRankingTab(gv, cls);
  expect((await tableRows(gv)).map((r) => [r.rank, r.name, r.avgEx, r.avgExam, r.score])).toEqual([
    ['1', 'Học viên Một', '100,0', '0,0', '30,0'],
    ['2', 'Học viên Hai', '50,0', '0,0', '15,0'],
  ]);
  await shot(gv, 'TC103', 5);
  await resetClock(gv);
});
