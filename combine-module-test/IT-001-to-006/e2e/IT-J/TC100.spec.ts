import { expect, test } from '@playwright/test';
import {
  B1,
  B2,
  answerAndSubmitSet,
  apiSubmitSet,
  boardRows,
  breakdown,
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
  openSetFromS11,
  rankingSeg,
  resetClock,
  s06Score,
  seeded,
  serverNow,
  setDeadline,
  setRow,
  shot,
  tableRows,
  vnDateTime,
} from './helpers';

itHooks();

test('TC100 [008:AC-2.6] [008:AC-11.1] [008:AC-6.5] [005:AC-23.1] [005:AC-23.2] [003:AC-23.4] Nộp muộn qua S05 một bộ "Quá hạn" → 0 thay bằng đủ điểm, "Nộp muộn" trên S06 và S09, hạng lên 1', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  await clockTo(gv, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J05', [B1, B2]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const s2 = cur.set('Bộ 2 · Cảm ơn');
  const cls = await newClass(gv, 'Lớp HSK1-J05 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  await setDeadline(gv, cls, s1.id, '2026-10-30');
  await setDeadline(gv, cls, s2.id, '2026-10-30');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitSet(hv1, cls, s1, 'AABA'); // 8/10
  await apiSubmitSet(hv2, cls, s1, 'ABAB'); // 7/10
  await apiSubmitSet(hv2, cls, s2, 'ABAB'); // 7/10
  await clockForwardTo(hv1, '2026-10-31 09:00');

  // 1. S11 "Bài 2 · 谢谢" → "Bộ 2 · Cảm ơn" (S05).
  await openSetFromS11(hv1, cls, s2.lesson, 'Bộ 2 · Cảm ơn');
  const s05 = hv1.locator('[data-screen="S05"]');
  await expect(s05.locator('.hv-row__chips')).toContainText('Quá hạn');
  await expect(hv1.getByRole('button', { name: 'Bắt đầu làm' })).toBeVisible();
  await shot(hv1, 'TC100', 1);

  // 2. Answer A, A, A, B → 9/10, late.
  await answerAndSubmitSet(hv1, cls, s2, 'AAAB');
  const at = vnDateTime(await serverNow(hv1));
  await expect(s06Score(hv1)).toHaveText('9 / 10 điểm (90%)');
  await expect(hv1.locator('[data-screen="S06"]')).toContainText('Nộp muộn');
  await shot(hv1, 'TC100', 2);

  // 3. S09.
  await openS09(hv1, cls);
  await myScore(hv1);
  await expectRow(
    setRow(hv1, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'),
    ['Đã có điểm', 'Nộp muộn', '9/10 · 90%'],
    '90/100',
  );
  await expectSummary(hv1, { avgEx: '85,0', nEx: 2, score: '25,5' });
  await shot(hv1, 'TC100', 3);
  await rankingSeg(hv1);
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score, r.medal])).toEqual([
    ['1', 'Học viên Một', '25,5', 'Vàng'],
    ['2', 'Học viên Hai', '21,0', 'Bạc'],
  ]);

  // 4. GV signs in again, T04 tab "Xếp hạng".
  await gvA01(gv);
  await openRankingTab(gv, cls);
  const t = await tableRows(gv);
  expect([t[0]!.rank, t[0]!.name, t[0]!.avgEx, t[0]!.avgExam, t[0]!.score]).toEqual([
    '1',
    'Học viên Một',
    '85,0',
    '0,0',
    '25,5',
  ]);
  expect(t[0]!.updated).toMatch(/^31\/10\/2026 09:0\d$/);
  expect(t[0]!.updated <= at).toBe(true);
  const d = await breakdown(gv, 'Học viên Một');
  const row = d.locator('tbody tr', { hasText: 'Bộ 2 · Cảm ơn' });
  await expect(row).toContainText('9/10 · 90%');
  await expect(row.locator('td').last()).toHaveText('90/100');
  await shot(gv, 'TC100', 4);

  // 5.
  await resetClock(gv);
});
