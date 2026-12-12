import { expect, test } from '@playwright/test';
import {
  T09,
  apiSubmitSet,
  boardRows,
  curriculum,
  endClass,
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
  refresh,
  resetClock,
  seeded,
  serverNow,
  setDeadline,
  setRow,
  settle,
  shot,
  tableRows,
  vnDateTime,
  nearMinute,
} from './helpers';

itHooks();

test('TC105 [008:AC-5.5] [008:AC-3.2] [008:AC-8.6] [008:AC-8.1] [005:AC-19.4] [003:AC-10.1] [003:AC-10.3] Chấm lại áp cho lớp "Đã kết thúc": "Xếp hạng cuối cùng" đổi thứ tự; lớp Đang học tính lại riêng', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J10', [
    { name: 'Bài 1 · 你好', sets: [{ title: 'Bộ 1 · Chào hỏi' }] },
  ]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const sang = await newClass(gv, 'Lớp HSK1-J10 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  const chieu = await newClass(gv, 'Lớp HSK1-J10 Chiều', cur.cur, [ids.hv1, ids.hv3]);
  await setDeadline(gv, sang, s1.id, '2026-10-31');
  await setDeadline(gv, chieu, s1.id, '2026-10-31');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  const hv3 = await hvPage(browser, ids.hv3);
  await apiSubmitSet(hv1, sang, s1, 'AAAB'); // 9
  await apiSubmitSet(hv2, sang, s1, 'ABAA'); // 8
  await apiSubmitSet(hv1, chieu, s1, 'ABAA'); // 8
  await apiSubmitSet(hv3, chieu, s1, 'AAAA'); // 10
  await endClass(gv, sang);

  // 1. hv1 S09, "Chọn lớp" → Sáng.
  await openS09(hv1);
  const picker = hv1.getByRole('combobox', { name: 'Chọn lớp' });
  const names = (await picker.locator('option').allInnerTexts()).map((s) => s.trim());
  const iC = names.findIndex((n) => n.startsWith('Lớp HSK1-J10 Chiều'));
  const iS = names.findIndex((n) => n.startsWith('Lớp HSK1-J10 Sáng'));
  expect(iC, names.join(' | ')).toBeGreaterThanOrEqual(0);
  expect(iS, names.join(' | ')).toBeGreaterThan(iC);
  await picker.selectOption(sang);
  await settle(hv1);
  await expect(
    hv1.getByText('Lớp đã kết thúc · Xếp hạng cuối cùng', { exact: true }),
  ).toBeVisible();
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '27,0'],
    ['2', 'Học viên Hai', '24,0'],
  ]);
  await shot(hv1, 'TC105', 1);

  // 2. GV regrade: Câu 2 key A → B → "Chấm lại và lưu".
  await gv.goto(T09(cur.cur, s1.lesson));
  const block = gv.getByRole('region', { name: 'Bộ bài tập 1', exact: true });
  await block
    .getByRole('region', { name: 'Câu 2', exact: true })
    .getByRole('radio', { name: 'Đáp án đúng B' })
    .check();
  await block.getByRole('button', { name: 'Lưu thay đổi' }).click();
  const dlg = gv.getByRole('alertdialog');
  await expect(dlg).toContainText('Thay đổi này làm thay đổi điểm của 4 bài nộp. Chấm lại và lưu?');
  await shot(gv, 'TC105', 2);
  await dlg.getByRole('button', { name: 'Chấm lại và lưu' }).click();
  await expect(dlg).toBeHidden();
  await expect(block.getByText('Chưa lưu', { exact: true })).toHaveCount(0);
  const regradeAt = vnDateTime(await serverNow(gv));

  // 3. hv1 "Làm mới" on Sáng.
  await refresh(hv1);
  await expect(
    hv1.getByText('Lớp đã kết thúc · Xếp hạng cuối cùng', { exact: true }),
  ).toBeVisible();
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Hai', '30,0'],
    ['2', 'Học viên Một', '21,0'],
  ]);
  await expect(pin(hv1)).toContainText('Hạng 2/2');
  await shot(hv1, 'TC105', 3);
  await myScore(hv1);
  await expectRow(setRow(hv1, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'), ['7/10 · 70%'], '70/100');
  await expectSummary(hv1, { avgEx: '70,0' });

  // 4. Chiều.
  await picker.selectOption(chieu);
  await settle(hv1);
  await rankingSeg(hv1);
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '30,0'],
    ['2', 'Học viên Ba', '24,0'],
  ]);
  await expect(pin(hv1)).toContainText('Hạng 1/2');
  await shot(hv1, 'TC105', 4);

  // 5. T04 Sáng.
  await openRankingTab(gv, sang);
  const t = await tableRows(gv);
  expect(t.map((r) => [r.rank, r.name, r.avgEx, r.avgExam, r.score])).toEqual([
    ['1', 'Học viên Hai', '100,0', '0,0', '30,0'],
    ['2', 'Học viên Một', '70,0', '0,0', '21,0'],
  ]);
  for (const r of t)
    expect(nearMinute(r.updated, regradeAt), `${r.updated} vs ${regradeAt}`).toBe(true);
  expect(t[0]!.updated).toBe(t[1]!.updated);
  await shot(gv, 'TC105', 5);
  await resetClock(gv);
});
