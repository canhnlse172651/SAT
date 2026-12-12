import { expect, test } from '@playwright/test';
import {
  T09,
  advanceClock,
  apiSubmitSet,
  boardRows,
  curriculum,
  expectRow,
  expectSummary,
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
  seeded,
  serverNow,
  setDeadline,
  setRow,
  shot,
  tableRows,
  vnDateTime,
} from './helpers';

itHooks();

test('TC104 [008:AC-3.1] [008:AC-3.3] [008:AC-6.5] [008:AC-6.3] [008:AC-11.4] [005:AC-19.2] [005:AC-19.4] [005:AC-19.5] Sửa đáp án ở T09 → "Chấm lại và lưu": hv1 9→7, hv2 8→10, S06 ghi chú, S09/T04 đảo hạng', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J09', [
    { name: 'Bài 1 · 你好', sets: [{ title: 'Bộ 1 · Chào hỏi' }] },
  ]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const cls = await newClass(gv, 'Lớp HSK1-J09 Sáng', cur.cur, [ids.hv1, ids.hv2, ids.hv3]);
  await setDeadline(gv, cls, s1.id, '2026-10-31');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitSet(hv1, cls, s1, 'AAAB'); // 9/10
  await apiSubmitSet(hv2, cls, s1, 'ABAA'); // 8/10

  // 1. +1 h.
  await advanceClock(gv, 3_600_000);

  // 2. T07/T09 tab "Bài tập": Câu 2 key A → B, "Lưu thay đổi".
  await gv.goto(T09(cur.cur, s1.lesson));
  const block = gv.getByRole('region', { name: 'Bộ bài tập 1', exact: true });
  await block
    .getByRole('region', { name: 'Câu 2', exact: true })
    .getByRole('radio', { name: 'Đáp án đúng B' })
    .check();
  await block.getByRole('button', { name: 'Lưu thay đổi' }).click();
  const dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText('Thay đổi này làm thay đổi điểm của 2 bài nộp. Chấm lại và lưu?');
  await expect(dlg).toContainText('Điểm của bài nộp và điểm xếp hạng được tính lại ở mọi lớp.');
  await expect(dlg.getByRole('button', { name: 'Chấm lại và lưu' })).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Hủy' })).toBeVisible();
  await shot(gv, 'TC104', 2);

  // 3. "Chấm lại và lưu".
  await dlg.getByRole('button', { name: 'Chấm lại và lưu' }).click();
  await expect(dlg).toBeHidden();
  await expect(block.getByText('Chưa lưu', { exact: true })).toHaveCount(0);
  const regradeAt = vnDateTime(await serverNow(gv));
  await shot(gv, 'TC104', 3);

  // 4. hv1 S09 "Điểm của tôi", tap the set row → S06.
  await openS09(hv1, cls);
  await myScore(hv1);
  await expectRow(setRow(hv1, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'), ['7/10 · 70%'], '70/100');
  await expectSummary(hv1, { avgEx: '70,0', score: '21,0' });
  await shot(hv1, 'TC104', 4);
  await setRow(hv1, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi').click();
  await expect(s06Score(hv1)).toHaveText('7 / 10 điểm (70%)');
  await expect(hv1.locator('[data-screen="S06"]')).toContainText(
    'Điểm đã được cập nhật ngày 30/10/2026 do giáo viên sửa đáp án: 9 → 7',
  );
  await shot(hv1, 'TC104', 5);

  // 5. Back to S09 "Xếp hạng".
  await hv1.goBack();
  await rankingSeg(hv1);
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score, r.medal])).toEqual([
    ['1', 'Học viên Hai', '30,0', 'Vàng'],
    ['2', 'Học viên Một', '21,0', 'Bạc'],
  ]);
  await expect(pin(hv1)).toContainText('Hạng 2/3');
  await shot(hv1, 'TC104', 6);

  // 6. T04.
  await openRankingTab(gv, cls);
  const t = await tableRows(gv);
  expect(t.map((r) => [r.rank, r.name, r.avgEx, r.avgExam, r.score])).toEqual([
    ['1', 'Học viên Hai', '100,0', '0,0', '30,0'],
    ['2', 'Học viên Một', '70,0', '0,0', '21,0'],
    ['—', 'Học viên Ba', '0,0', '0,0', '0,0'],
  ]);
  expect(t[0]!.updated).toBe(t[1]!.updated);
  expect(t[0]!.updated).toMatch(/^30\/10\/2026 10:\d\d$/);
  expect(t[0]!.updated <= regradeAt).toBe(true);
  await shot(gv, 'TC104', 7);
  await resetClock(gv);
});
