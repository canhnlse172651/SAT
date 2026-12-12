import { expect, test } from '@playwright/test';
import {
  B1,
  B2,
  T09,
  apiSubmitSet,
  breakdown,
  clockForwardTo,
  curriculum,
  expectRow,
  expectSummary,
  gvAt,
  hiddenLine,
  hvPage,
  itHooks,
  myScore,
  newClass,
  openRankingTab,
  openS09,
  refresh,
  relogin,
  resetClock,
  seeded,
  setDeadline,
  setRow,
  shot,
  tableRows,
} from './helpers';

itHooks();

test('TC107 [008:AC-4.6] [008:AC-11.3] [008:AC-10.2] [008:AC-4.2] [002:AC-9.6] [003:AC-22.5] Lưu trữ "Bộ 1 · Chào hỏi" ở T07 → mọi lớp: bài đã nộp vẫn tính, 0 quá hạn bị bỏ, GV thấy "Đã lưu trữ"; khôi phục trả lại 0', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J12', [B1, B2]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const s2 = cur.set('Bộ 2 · Cảm ơn');
  const sang = await newClass(gv, 'Lớp HSK1-J12 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  const chieu = await newClass(gv, 'Lớp HSK1-J12 Chiều', cur.cur, [ids.hv3]);
  await setDeadline(gv, sang, s1.id, '2026-10-30');
  await setDeadline(gv, sang, s2.id, '2026-10-30');
  await setDeadline(gv, chieu, s1.id, '2026-10-30');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  const hv3 = await hvPage(browser, ids.hv3);
  await apiSubmitSet(hv1, sang, s1, 'AABA'); // 8
  await apiSubmitSet(hv1, sang, s2, 'AAAA'); // 10
  await apiSubmitSet(hv2, sang, s2, 'ABAB'); // 7
  await apiSubmitSet(hv3, chieu, s1, 'ABBB'); // 5
  await clockForwardTo(gv, '2026-10-31 09:00');
  await relogin(gv, 'GV');

  // 1. T07/T09 "Bài 1 · 你好" tab "Bài tập": "Lưu trữ" on Bộ 1.
  await gv.goto(T09(cur.cur, s1.lesson));
  const block = gv.getByRole('region', { name: 'Bộ bài tập 1', exact: true });
  await expect(block.getByLabel('Tiêu đề', { exact: true })).toHaveValue('Bộ 1 · Chào hỏi');
  await block.getByRole('button', { name: 'Lưu trữ' }).click();
  const dlg = gv.getByRole('alertdialog');
  if (await dlg.isVisible({ timeout: 2000 }).catch(() => false))
    await dlg.getByRole('button', { name: 'Lưu trữ' }).click();
  await expect(gv.getByRole('switch', { name: 'Hiện mục lưu trữ (1)' })).toBeVisible();
  await expect(gv.getByRole('region', { name: /^Bộ bài tập \d+$/ })).toHaveCount(0);
  await shot(gv, 'TC107', 1);

  // 2. hv1 (Sáng).
  await openS09(hv1, sang);
  await myScore(hv1);
  await expect(hv1.locator('.rk-mine').getByText('Bộ 1 · Chào hỏi')).toHaveCount(0);
  await expect(hiddenLine(hv1)).toHaveText('Nội dung đã ẩn: 1 bộ bài tập · 80 điểm');
  await expectSummary(hv1, { avgEx: '90,0', nEx: 2, score: '27,0' });
  await shot(hv1, 'TC107', 2);
  // 3. hv2 (Sáng).
  await openS09(hv2, sang);
  await myScore(hv2);
  await expect(hv2.locator('.rk-mine').getByText('Bộ 1 · Chào hỏi')).toHaveCount(0);
  await expect(hiddenLine(hv2)).toHaveCount(0);
  await expectSummary(hv2, { avgEx: '70,0', nEx: 1, score: '21,0' });
  await shot(hv2, 'TC107', 3);
  // 4. hv3 (Chiều).
  await openS09(hv3, chieu);
  await myScore(hv3);
  await expect(hiddenLine(hv3)).toHaveText('Nội dung đã ẩn: 1 bộ bài tập · 50 điểm');
  await expectSummary(hv3, { avgEx: '50,0', nEx: 1, score: '15,0' });
  await shot(hv3, 'TC107', 4);

  // 5. GV T04 Sáng tab "Xếp hạng", breakdown of Học viên Hai.
  await openRankingTab(gv, sang);
  const hai = (await tableRows(gv)).find((r) => r.name === 'Học viên Hai')!;
  expect([hai.avgEx, hai.avgExam, hai.score]).toEqual(['70,0', '0,0', '21,0']);
  const d = await breakdown(gv, 'Học viên Hai');
  const r = d.locator('tbody tr', { hasText: 'Bộ 1 · Chào hỏi' });
  await expect(r).toContainText('Đã lưu trữ');
  await expect(r).toContainText('Không tính');
  await shot(gv, 'TC107', 5);

  // 6. T09 "Hiện mục lưu trữ (1)" → "Khôi phục"; hv2 "Làm mới".
  await gv.goto(T09(cur.cur, s1.lesson));
  await gv.getByRole('switch', { name: 'Hiện mục lưu trữ (1)' }).click();
  await gv
    .getByRole('region', { name: 'Bộ bài tập 1', exact: true })
    .getByRole('button', { name: 'Khôi phục' })
    .click();
  const dlg2 = gv.getByRole('alertdialog');
  if (await dlg2.isVisible({ timeout: 2000 }).catch(() => false))
    await dlg2.getByRole('button', { name: 'Khôi phục' }).click();
  await expect(gv.getByRole('switch', { name: /^Hiện mục lưu trữ/ })).toHaveCount(0);
  await refresh(hv2);
  await expectRow(setRow(hv2, 'Bài 1 · 你好', 'Bộ 1 · Chào hỏi'), ['Quá hạn'], '0/100');
  await expectSummary(hv2, { avgEx: '35,0', nEx: 2, score: '10,5' });
  await shot(hv2, 'TC107', 6);
  await resetClock(gv);
});
