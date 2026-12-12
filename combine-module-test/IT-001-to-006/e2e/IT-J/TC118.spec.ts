import { expect, test } from '@playwright/test';
import {
  advanceClock,
  boardRows,
  curriculum,
  doExamUI,
  doSetUI,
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
  pin,
  rankingSeg,
  resetClock,
  s06Score,
  s08Score,
  seeded,
  setDeadline,
  setRow,
  shot,
  tableRows,
} from './helpers';

itHooks();

test('TC118 [008:AC-1.2] [008:AC-1.10] [008:AC-1.5] [008:AC-13.5] [008:AC-11.1] [005:AC-16.2] [006:AC-13.2] Làm tròn qua dữ liệu thật: 6/7 → 86; TB 77,5; TB 83,67 → 83,7; 86,25 → 86,3; bộ chưa tới hạn không tính', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J23', [
    { name: 'Bài 1 · 你好', sets: [{ title: 'Bộ 1 · Chào hỏi', points: [5, 2, 2, 1] }] },
    { name: 'Bài 2 · 谢谢', sets: [{ title: 'Bộ 2 · Cảm ơn', points: [10, 5, 3, 2] }] },
    { name: 'Bài 3 · 再见', sets: [{ title: 'Bộ 3 · Tạm biệt', points: [1, 1, 1, 1, 1, 1, 1] }] },
  ]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const s2 = cur.set('Bộ 2 · Cảm ơn');
  const s3 = cur.set('Bộ 3 · Tạm biệt');
  const cls = await newClass(gv, 'Lớp HSK1-J23 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  await setDeadline(gv, cls, s1.id, '2026-10-31');
  await setDeadline(gv, cls, s2.id, '2026-10-31');
  await setDeadline(gv, cls, s3.id, '2026-11-01');
  const ex = await exam(gv, {
    name: 'Kiểm tra giữa kỳ HSK1 IT-J23',
    classIds: [cls],
    opensAt: '2026-10-30 09:05',
    dur: 45,
    closesAt: '2026-10-30 10:00',
  });
  await advanceClock(gv, 5 * 60_000);

  // 1. hv1 through S05 / S08.
  const hv1 = await hvPage(browser, ids.hv1);
  await doSetUI(hv1, cls, s1.lesson, s1, 'AABB');
  await expect(s06Score(hv1)).toHaveText('7 / 10 điểm (70%)');
  await doSetUI(hv1, cls, s2.lesson, s2, 'AABA');
  await expect(s06Score(hv1)).toHaveText('17 / 20 điểm (85%)');
  await doExamUI(hv1, ex, 'AAAB');
  await expect(s08Score(hv1)).toHaveText('90/100');
  await shot(hv1, 'TC118', 1);

  // 2. hv2.
  const hv2 = await hvPage(browser, ids.hv2);
  await doSetUI(hv2, cls, s1.lesson, s1, 'AABA');
  await doSetUI(hv2, cls, s2.lesson, s2, 'AABA');
  await doSetUI(hv2, cls, s3.lesson, s3, 'AAAAAAB');
  await expect(s06Score(hv2)).toHaveText('6 / 7 điểm (86%)');
  await shot(hv2, 'TC118', 2);
  await doExamUI(hv2, ex, 'AABB');
  await expect(s08Score(hv2)).toHaveText('70/100');

  // 3. hv1 S09 "Điểm của tôi".
  await openS09(hv1, cls);
  await myScore(hv1);
  await expectRow(setRow(hv1, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'), ['17/20 · 85%'], '85/100');
  await expectRow(
    setRow(hv1, 'Bài 3 · 再见', 'Bộ 3 · Tạm biệt'),
    ['Chưa làm', 'Hạn nộp 01/11/2026'],
    '—',
  );
  await expectSummary(hv1, {
    avgEx: '77,5',
    nEx: 2,
    avgExam: '90,0',
    formula: '30% × 77,5 + 70% × 90,0 = 86,3',
    score: '86,3',
  });
  await shot(hv1, 'TC118', 3);

  // 4. hv2 S09.
  await openS09(hv2, cls);
  await myScore(hv2);
  await expectRow(setRow(hv2, 'Bài 3 · 再见', 'Bộ 3 · Tạm biệt'), ['6/7 · 86%'], '86/100');
  await expectSummary(hv2, {
    avgEx: '83,7',
    nEx: 3,
    avgExam: '70,0',
    formula: '30% × 83,7 + 70% × 70,0 = 74,1',
  });
  await shot(hv2, 'TC118', 4);
  await rankingSeg(hv2);
  expect((await boardRows(hv2)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '86,3'],
    ['2', 'Học viên Hai', '74,1'],
  ]);
  await expect(pin(hv2)).toContainText('Hạng 2/2');

  // 5. T04.
  await openRankingTab(gv, cls);
  expect((await tableRows(gv)).map((r) => [r.rank, r.name, r.avgEx, r.avgExam, r.score])).toEqual([
    ['1', 'Học viên Một', '77,5', '90,0', '86,3'],
    ['2', 'Học viên Hai', '83,7', '70,0', '74,1'],
  ]);
  await shot(gv, 'TC118', 5);
  await resetClock(gv);
});
