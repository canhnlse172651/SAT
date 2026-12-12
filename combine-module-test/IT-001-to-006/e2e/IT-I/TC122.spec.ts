import { expect, test } from '@playwright/test';
import {
  T04,
  T16,
  boardRows,
  clockTo,
  ensureGv,
  gvPage,
  hvPage,
  i02Data,
  openRankingTab,
  openS09,
  shot,
  submitExam,
  tableRows,
  useItCleanup,
  vn,
} from './helpers';

useItCleanup();

test('TC122 [003:AC-8.1] [003:AC-8.9] [005:AC-20.1] [006:AC-15.2] [008:AC-10.1] [008:AC-10.2] [008:AC-7.2] Smoke phía GV: T04 tab "Học viên", tab "Nội dung" → "Bài nộp" → T14, T16 và tab "Xếp hạng" khớp nhau và khớp S09 (HV Chưa kích hoạt không có trên bảng)', async ({
  browser,
}) => {
  test.setTimeout(240_000);
  const { page: gv } = await gvPage(browser);
  // Precondition: data through the real 001/002/003/005/006 APIs. The TC's day (30/10/2026, exam 09:05–10:00) is already past
  // in real time and the clock must not move backwards (Mongoose createdAt is wall-clock: 006 settle then treats every member
  // as added after the close). The same schedule is run one day later (31/10/2026); no date appears in the expected results.
  await clockTo(gv, vn('2026-10-31', '09:00:00'));
  await ensureGv(gv);
  const d = await i02Data(browser, gv, async (id) => (await hvPage(browser, id)).page);
  await clockTo(gv, vn('2026-10-31', '09:05:30'));
  await submitExam(d.hv1, d.exam.id, d.examContent, [0, 0, 1, 0]); // 8/10
  await clockTo(gv, vn('2026-10-31', '10:00:15'));
  await ensureGv(gv);

  // 1. T04 tab "Học viên".
  await gv.goto(T04(d.cls.id));
  await gv.getByRole('tab', { name: /Học viên/ }).click();
  const panel = gv.getByRole('tabpanel');
  const member = (n: string) => panel.getByRole('row').filter({ hasText: n });
  await expect(panel.getByRole('row').filter({ hasText: '@' })).toHaveCount(3);
  await expect(member('Học viên Một')).toContainText('Đã kích hoạt');
  await expect(member('Học viên Hai')).toContainText('Đã kích hoạt');
  await expect(member('Lê Thu Hà')).toContainText('Chưa kích hoạt');
  await shot(gv, 'TC122', 1);

  // 2. Tab "Nội dung" → "Bài nộp" of "Bộ 1 · Chào hỏi" → "Xem bài nộp" of Học viên Một.
  await gv.getByRole('tab', { name: 'Nội dung' }).click();
  await gv.getByRole('button', { name: 'Bài nộp: Bộ 1 · Chào hỏi' }).click();
  const drawer = gv.getByRole('dialog', { name: 'Bài nộp' });
  await expect(drawer.getByRole('columnheader', { name: 'Nộp lúc' })).toBeVisible();
  await expect(drawer.getByRole('row').filter({ hasText: 'Học viên Một' })).toContainText(
    /9\s*\/\s*10/,
  );
  await expect(drawer.getByRole('row').filter({ hasText: 'Học viên Hai' })).toContainText(
    /6\s*\/\s*10/,
  );
  await shot(gv, 'TC122', '2a');
  await drawer
    .getByRole('link', { name: 'Xem bài nộp của Học viên Một' })
    .or(drawer.getByRole('button', { name: 'Xem bài nộp của Học viên Một' }))
    .click();
  await expect(gv.getByRole('heading', { name: 'Xem bài nộp' })).toBeVisible();
  await expect(gv.getByText('9 / 10 điểm (90%)')).toBeVisible();
  await shot(gv, 'TC122', 2);

  // 3. T16 of the exam for class I02.
  await gv.goto(T16(d.exam.id, d.cls.id));
  const t16 = (n: string) => gv.locator('tbody tr', { hasText: n });
  await expect(t16('Học viên Một')).toContainText('Đã nộp');
  await expect(t16('Học viên Một')).toContainText('80/100');
  await expect(t16('Học viên Hai')).toContainText('Không làm bài · 0/100');
  await expect(t16('Lê Thu Hà')).toHaveCount(0);
  await shot(gv, 'TC122', 3);

  // 4. T04 tab "Xếp hạng", details of Học viên Một and Học viên Hai.
  await openRankingTab(gv, d.cls.id);
  const rows = await tableRows(gv);
  expect(rows.map((r) => [r.name, r.avgEx, r.avgExam, r.score, r.rank])).toEqual([
    ['Học viên Một', '90,0', '80,0', '83,0', '1'],
    ['Học viên Hai', '60,0', '0,0', '18,0', '2'],
  ]);
  const details = gv.locator('.rk-tbl__detail');
  await gv.getByRole('button', { name: 'Chi tiết điểm của Học viên Một' }).click();
  await expect(details.first()).toContainText('90/100');
  await expect(details.first()).toContainText('80/100');
  await shot(gv, 'TC122', '4a');
  await gv.getByRole('button', { name: 'Chi tiết điểm của Học viên Hai' }).click();
  const hai = details.filter({ hasText: '60/100' });
  await expect(hai).toHaveCount(1);
  await expect(hai).toContainText('0/100');
  await expect(hai).toContainText('Không làm bài');
  await shot(gv, 'TC122', 4);

  // 5. hv1 S09 "Xếp hạng".
  await openS09(d.hv1);
  const board = await boardRows(d.hv1);
  expect(board.map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '83,0'],
    ['2', 'Học viên Hai', '18,0'],
  ]);
  await expect(d.hv1.locator('.rk-pod--1 .rk-no__medal')).toHaveText('Vàng');
  await expect(d.hv1.locator('.rk-pod--2 .rk-no__medal')).toHaveText('Bạc');
  await expect(d.hv1.getByRole('link', { name: 'Vị trí của tôi' })).toContainText('Hạng 1/2');
  await shot(d.hv1, 'TC122', 5);
});
