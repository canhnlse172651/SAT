import { expect, test } from '@playwright/test';
import {
  B1,
  S02,
  T09,
  advanceClock,
  boardRows,
  curriculum,
  doSetUI,
  gvAt,
  hvPage,
  itHooks,
  newClass,
  openRankingTab,
  openS09,
  pin,
  rankingSeg,
  refresh,
  resetClock,
  s06Score,
  seeded,
  setDeadline,
  shot,
  tableRows,
} from './helpers';

itHooks();

test('TC114 [008:AC-6.1] [008:AC-6.2] [008:AC-6.6] [008:AC-7.4] [008:AC-3.3] [005:AC-19.4] [005:AC-15.3] Phá hòa: cùng 24,0 thì HV đạt điểm sớm hơn đứng trước; sau chấm lại cùng lúc thì xếp theo tên "Ba" trước "Một"', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J19', [{ name: B1.name, sets: B1.sets }]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const cls = await newClass(gv, 'Lớp HSK1-J19 Sáng', cur.cur, [ids.hv1, ids.hv2, ids.hv3]);
  await setDeadline(gv, cls, s1.id, '2026-10-31');

  // 1. hv2 at 09:00: A, A, A, A.
  const hv2 = await hvPage(browser, ids.hv2);
  await hv2.goto(S02(cls));
  await doSetUI(hv2, cls, s1.lesson, s1, 'AAAA');
  await expect(s06Score(hv2)).toHaveText('10 / 10 điểm (100%)');
  // 2. +10 min, hv1: A, A, B, A.
  await advanceClock(gv, 600_000);
  const hv1 = await hvPage(browser, ids.hv1);
  await hv1.goto(S02(cls));
  await doSetUI(hv1, cls, s1.lesson, s1, 'AABA');
  await expect(s06Score(hv1)).toHaveText('8 / 10 điểm (80%)');
  // 3. +10 min, hv3: A, A, B, A.
  await advanceClock(gv, 600_000);
  const hv3 = await hvPage(browser, ids.hv3);
  await hv3.goto(S02(cls));
  await doSetUI(hv3, cls, s1.lesson, s1, 'AABA');
  await expect(s06Score(hv3)).toHaveText('8 / 10 điểm (80%)');
  await shot(hv3, 'TC114', 3);

  // 4. hv3 S09 "Xếp hạng"; GV T04.
  await openS09(hv3, cls);
  await rankingSeg(hv3);
  expect((await boardRows(hv3)).map((r) => [r.rank, r.name, r.score, r.medal])).toEqual([
    ['1', 'Học viên Hai', '30,0', 'Vàng'],
    ['2', 'Học viên Một', '24,0', 'Bạc'],
    ['2', 'Học viên Ba', '24,0', 'Bạc'],
  ]);
  await expect(pin(hv3)).toContainText('Hạng 2/3');
  await shot(hv3, 'TC114', 4);
  await openRankingTab(gv, cls);
  expect((await tableRows(gv)).map((r) => [r.rank, r.name, r.updated])).toEqual([
    ['1', 'Học viên Hai', '30/10/2026 09:00'],
    ['2', 'Học viên Một', '30/10/2026 09:10'],
    ['2', 'Học viên Ba', '30/10/2026 09:20'],
  ]);
  await shot(gv, 'TC114', 5);

  // 5. +10 min (09:30): regrade, Câu 3 key A → B.
  await advanceClock(gv, 600_000);
  await gv.goto(T09(cur.cur, s1.lesson));
  const block = gv.getByRole('region', { name: 'Bộ bài tập 1', exact: true });
  await block
    .getByRole('region', { name: 'Câu 3', exact: true })
    .getByRole('radio', { name: 'Đáp án đúng B' })
    .check();
  await block.getByRole('button', { name: 'Lưu thay đổi' }).click();
  const dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText('Thay đổi này làm thay đổi điểm của 3 bài nộp. Chấm lại và lưu?');
  await dlg.getByRole('button', { name: 'Chấm lại và lưu' }).click();
  await expect(dlg).toBeHidden();
  await expect(block.getByText('Chưa lưu', { exact: true })).toHaveCount(0);
  await shot(gv, 'TC114', 6);

  // 6. "Làm mới" on S09 and T04.
  await refresh(hv3);
  expect((await boardRows(hv3)).map((r) => [r.rank, r.name, r.score, r.medal])).toEqual([
    ['1', 'Học viên Ba', '30,0', 'Vàng'],
    ['1', 'Học viên Một', '30,0', 'Vàng'],
    ['3', 'Học viên Hai', '24,0', 'Đồng'],
  ]);
  await expect(pin(hv3)).toContainText('Hạng 1/3');
  await shot(hv3, 'TC114', 7);
  await openRankingTab(gv, cls);
  await refresh(gv);
  expect((await tableRows(gv)).map((r) => [r.rank, r.name, r.updated])).toEqual([
    ['1', 'Học viên Ba', '30/10/2026 09:30'],
    ['1', 'Học viên Một', '30/10/2026 09:30'],
    ['3', 'Học viên Hai', '30/10/2026 09:30'],
  ]);
  await shot(gv, 'TC114', 8);
  await resetClock(gv);
});
