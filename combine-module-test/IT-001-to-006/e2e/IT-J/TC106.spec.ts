import { expect, test } from '@playwright/test';
import {
  B1,
  B2,
  S06,
  T04,
  apiSubmitSet,
  boardRows,
  breakdown,
  clockForwardTo,
  curriculum,
  expectRow,
  expectSummary,
  gvAt,
  hiddenLine,
  hvPage,
  itHooks,
  lessonGroup,
  myScore,
  newClass,
  openRankingTab,
  openS09,
  rankingSeg,
  refresh,
  relogin,
  resetClock,
  seeded,
  setDeadline,
  setRow,
  shot,
} from './helpers';

itHooks();

test('TC106 [008:AC-4.1] [008:AC-4.2] [008:AC-4.4] [008:AC-4.5] [008:AC-11.3] [008:AC-10.2] [003:AC-16.1] [003:AC-16.2] [003:AC-17.3] [005:AC-21.4] Ẩn "Bài tập" của Bài 2 ở lớp Sáng: bộ đã nộp vẫn tính, 0 quá hạn bị bỏ, lớp Chiều không đổi; hiện lại khôi phục', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J11', [B1, B2]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const s2 = cur.set('Bộ 2 · Cảm ơn');
  const sang = await newClass(gv, 'Lớp HSK1-J11 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  const chieu = await newClass(gv, 'Lớp HSK1-J11 Chiều', cur.cur, [ids.hv3]);
  await setDeadline(gv, sang, s1.id, '2026-10-30');
  await setDeadline(gv, sang, s2.id, '2026-10-30');
  await setDeadline(gv, chieu, s2.id, '2026-10-30');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  const hv3 = await hvPage(browser, ids.hv3);
  await apiSubmitSet(hv1, sang, s1, 'AABA'); // 8
  await apiSubmitSet(hv1, sang, s2, 'AAAB'); // 9
  await apiSubmitSet(hv2, sang, s1, 'ABBA'); // 6
  await apiSubmitSet(hv3, chieu, s2, 'AAAA'); // 10
  await clockForwardTo(gv, '2026-10-31 09:00');
  await relogin(gv, 'GV');

  // 1. GV T04 Sáng tab "Nội dung": "Ẩn với lớp" on Bài tập of Bài 2.
  await gv.goto(T04(sang, 'noi-dung'));
  await gv.getByRole('button', { name: 'Ẩn với lớp: Bài tập của Bài 2 · 谢谢' }).click();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Ẩn với lớp' }).click();
  await expect(
    gv.getByText('Đã ẩn «Bài tập» của «Bài 2 · 谢谢» với lớp', { exact: true }),
  ).toBeVisible();
  const row2 = gv.getByRole('tabpanel').getByRole('row').filter({ hasText: 'Bài 2 · 谢谢' });
  await expect(row2.getByText('Đang ẩn', { exact: true })).toBeVisible();
  await shot(gv, 'TC106', 1);

  // 2. hv1 S09 Sáng "Điểm của tôi".
  await openS09(hv1, sang);
  await myScore(hv1);
  await expect(lessonGroup(hv1, 'Bài 2 · 谢谢')).toHaveCount(0);
  await expect(hiddenLine(hv1)).toHaveCount(1);
  await expect(hiddenLine(hv1)).toHaveText('Nội dung đã ẩn: 1 bộ bài tập · 90 điểm');
  await expect(hiddenLine(hv1).locator('a, button')).toHaveCount(0);
  await expectSummary(hv1, { avgEx: '85,0', nEx: 2, score: '25,5', submitted: '1/1' });
  await shot(hv1, 'TC106', 2);

  // 3. S06 of Bộ 2 in Sáng.
  await hv1.goto(S06(sang, s2.id));
  await expect(
    hv1.getByText('Không tìm thấy nội dung bạn yêu cầu.', { exact: true }),
  ).toBeVisible();
  await shot(hv1, 'TC106', 3);

  // 4. hv2.
  await openS09(hv2, sang);
  await myScore(hv2);
  await expect(lessonGroup(hv2, 'Bài 2 · 谢谢')).toHaveCount(0);
  await expect(hiddenLine(hv2)).toHaveCount(0);
  await expectSummary(hv2, { avgEx: '60,0', nEx: 1, score: '18,0' });
  await shot(hv2, 'TC106', 4);
  await rankingSeg(hv2);
  expect((await boardRows(hv2)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '25,5'],
    ['2', 'Học viên Hai', '18,0'],
  ]);

  // 5. hv3 (Chiều).
  await openS09(hv3, chieu);
  await myScore(hv3);
  await expectRow(setRow(hv3, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'), ['Đã có điểm', '10/10 · 100%']);
  await expect(hiddenLine(hv3)).toHaveCount(0);
  await expectSummary(hv3, { score: '30,0' });
  await shot(hv3, 'TC106', 5);

  // 6. GV tab "Xếp hạng", breakdown of Học viên Một.
  await openRankingTab(gv, sang);
  const d = await breakdown(gv, 'Học viên Một');
  const r = d.locator('tbody tr', { hasText: 'Bộ 2 · Cảm ơn' });
  await expect(r).toContainText('Đã ẩn trong lớp');
  await expect(r.locator('td').last()).toHaveText('90/100');
  await expect(d).toContainText('Bài tập · TB 85,0');
  await shot(gv, 'TC106', 6);

  // 7. "Hiện với lớp"; hv2 and hv1 "Làm mới".
  await gv.goto(T04(sang, 'noi-dung'));
  await gv.getByRole('button', { name: 'Hiện với lớp: Bài tập của Bài 2 · 谢谢' }).click();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Hiện với lớp' }).click();
  await expect(
    gv.getByRole('button', { name: 'Ẩn với lớp: Bài tập của Bài 2 · 谢谢' }),
  ).toBeVisible();
  await myScore(hv2);
  await refresh(hv2);
  await expectRow(setRow(hv2, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'), ['Quá hạn'], '0/100');
  await expectSummary(hv2, { avgEx: '30,0', nEx: 2, score: '9,0' });
  await shot(hv2, 'TC106', 7);
  await openS09(hv1, sang);
  await myScore(hv1);
  await refresh(hv1);
  await expectRow(setRow(hv1, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'), ['9/10 · 90%']);
  await expect(hiddenLine(hv1)).toHaveCount(0);
  await shot(hv1, 'TC106', 8);
  await resetClock(gv);
});
