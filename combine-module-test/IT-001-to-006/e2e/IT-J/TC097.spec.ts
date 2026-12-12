import { expect, test } from '@playwright/test';
import {
  B1,
  S02,
  boardRows,
  clockTo,
  curriculum,
  doSetUI,
  expectSummary,
  gvPage,
  hvPage,
  itHooks,
  myScore,
  newClass,
  openRankingTab,
  openS09,
  pin,
  rankingSeg,
  s06Score,
  seeded,
  setDeadline,
  shot,
  tableRows,
} from './helpers';

itHooks();

test('TC097 [008:AC-1.7] [008:AC-1.1] [008:AC-11.9] [008:AC-13.1] [008:AC-13.5] [003:AC-13.8] [005:AC-16.2] Lớp không có bài thi: 100% bài tập qua S05 chỉ đạt tối đa 30,0', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  await clockTo(gv, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J02', [
    { name: 'Bài 1 · 你好', sets: [{ title: 'Bộ 1 · Chào hỏi' }] },
  ]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const cls = await newClass(gv, 'Lớp HSK1-J02 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  await setDeadline(gv, cls, s1.id, '2026-10-31');

  // 1–2. Submissions through S02 → S11 → S05.
  const hv1 = await hvPage(browser, ids.hv1);
  await hv1.goto(S02(cls));
  await doSetUI(hv1, cls, s1.lesson, s1, 'AAAA');
  await expect(s06Score(hv1)).toHaveText('10 / 10 điểm (100%)');
  const hv2 = await hvPage(browser, ids.hv2);
  await hv2.goto(S02(cls));
  await doSetUI(hv2, cls, s1.lesson, s1, 'ABBB');
  await expect(s06Score(hv2)).toHaveText('5 / 10 điểm (50%)');
  await shot(hv2, 'TC097', 1);

  // 3. S02 has no "Bài thi của lớp (…)"; S09.
  await hv1.goto(S02(cls));
  await expect(hv1.locator('[data-screen="S02"]')).toBeVisible();
  await expect(hv1.getByText('Lớp HSK1-J02 Sáng').first()).toBeVisible();
  await expect(hv1.getByText(/Bài thi của lớp \(/)).toHaveCount(0);
  await openS09(hv1, cls);
  await rankingSeg(hv1);
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score, r.medal])).toEqual([
    ['1', 'Học viên Một', '30,0', 'Vàng'],
    ['2', 'Học viên Hai', '15,0', 'Bạc'],
  ]);
  await expect(pin(hv1)).toContainText('Hạng 1/2');
  await shot(hv1, 'TC097', 2);

  // 4. "Điểm của tôi" + "Cách tính điểm".
  await myScore(hv1);
  await expectSummary(hv1, {
    avgEx: '100,0',
    nEx: 1,
    avgExam: '0,0',
    nExam: 0,
    formula: '30% × 100,0 + 70% × 0,0 = 30,0',
  });
  await expect(hv1.getByText('Lớp chưa có bài thi nào.', { exact: true })).toBeVisible();
  await hv1.getByRole('button', { name: 'Cách tính điểm' }).click();
  await expect(
    hv1.getByText('Điểm xếp hạng = 30% × TB bài tập + 70% × TB bài thi', { exact: true }),
  ).toBeVisible();
  await shot(hv1, 'TC097', 3);

  // 5. T04.
  await openRankingTab(gv, cls);
  expect((await tableRows(gv)).map((r) => [r.rank, r.name, r.avgEx, r.avgExam, r.score])).toEqual([
    ['1', 'Học viên Một', '100,0', '0,0', '30,0'],
    ['2', 'Học viên Hai', '50,0', '0,0', '15,0'],
  ]);
  await shot(gv, 'TC097', 4);
});
