import { expect, test } from '@playwright/test';
import {
  B1,
  B2,
  advanceClock,
  apiSubmitSet,
  boardRows,
  clockForwardTo,
  clockTo,
  curriculum,
  expectRow,
  expectSummary,
  gvA01,
  gvPage,
  hvPage,
  itHooks,
  myScore,
  newClass,
  openRankingTab,
  openS09,
  pin,
  rankingSeg,
  refresh,
  resetClock,
  seeded,
  serverNow,
  setDeadline,
  setRow,
  shot,
  tableRows,
} from './helpers';

itHooks();

test('TC099 [008:AC-2.5] [008:AC-1.8] [008:AC-6.5] [008:AC-6.6] [008:AC-13.2] [003:AC-21.3] [003:AC-23.3] [005:AC-23.6] Biên Hạn nộp 23:59:30 / 00:00:15: "Chưa làm" → "Quá hạn · 0/100", 80,0 → 40,0, hạng đảo', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  await clockTo(gv, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J04', [B1, B2]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const s2 = cur.set('Bộ 2 · Cảm ơn');
  const cls = await newClass(gv, 'Lớp HSK1-J04 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  await setDeadline(gv, cls, s1.id, '2026-10-30');
  await setDeadline(gv, cls, s2.id, '2026-10-30');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitSet(hv1, cls, s1, 'AABA'); // 8/10
  await apiSubmitSet(hv2, cls, s1, 'ABBB'); // 5/10
  await apiSubmitSet(hv2, cls, s2, 'AAAA'); // 10/10

  // 1. Clock → 30/10/2026 23:59:30.
  await clockForwardTo(hv1, '2026-10-30 23:59:30');
  // 2. hv1 S09 "Điểm của tôi".
  await openS09(hv1, cls);
  await myScore(hv1);
  await expectRow(
    setRow(hv1, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'),
    ['Chưa làm', 'Hạn nộp 30/10/2026'],
    '—',
  );
  await expectSummary(hv1, { avgEx: '80,0', nEx: 1, score: '24,0', rank: 'Hạng 1/2' });
  await shot(hv1, 'TC099', 2);

  // 3. +45 s → 31/10/2026 00:00:15.
  await advanceClock(hv1, 45_000);
  expect((await serverNow(hv1)).getTime()).toBeGreaterThanOrEqual(
    new Date('2026-10-30T17:00:00Z').getTime(),
  );

  // 4. "Làm mới", then "Xếp hạng".
  await refresh(hv1);
  await expectRow(setRow(hv1, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'), ['Quá hạn'], '0/100');
  await expectSummary(hv1, { avgEx: '40,0', nEx: 2, formula: '30% × 40,0 + 70% × 0,0 = 12,0' });
  await expect(hv1.getByText('Cập nhật lúc 00:00 · 31/10/2026', { exact: true })).toBeVisible();
  await shot(hv1, 'TC099', 4);
  await rankingSeg(hv1);
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score, r.medal])).toEqual([
    ['1', 'Học viên Hai', '22,5', 'Vàng'],
    ['2', 'Học viên Một', '12,0', 'Bạc'],
  ]);
  await expect(pin(hv1)).toContainText('Hạng 2/2');
  await shot(hv1, 'TC099', 5);

  // 5. GV signs in again at A01, T04 tab "Xếp hạng".
  await gvA01(gv);
  await openRankingTab(gv, cls);
  const t = await tableRows(gv);
  expect(t.map((r) => [r.rank, r.name, r.avgEx, r.avgExam, r.score])).toEqual([
    ['1', 'Học viên Hai', '75,0', '0,0', '22,5'],
    ['2', 'Học viên Một', '40,0', '0,0', '12,0'],
  ]);
  expect(t[1]!.updated).toBe('30/10/2026 23:59');
  await shot(gv, 'TC099', 6);

  // 6. Clock back.
  await resetClock(gv);
  expect(Math.abs((await serverNow(gv)).getTime() - Date.now())).toBeLessThan(120_000);
});
