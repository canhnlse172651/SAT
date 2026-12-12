import { expect, test } from '@playwright/test';
import {
  B1,
  B2,
  S05,
  S11,
  T04,
  answerAndSubmitSet,
  apiSubmitSet,
  boardRows,
  clockForwardTo,
  curriculum,
  endClass,
  expectRow,
  expectSummary,
  gvA01,
  gvAt,
  hvPage,
  itHooks,
  myScore,
  newClass,
  openS09,
  rankingSeg,
  refresh,
  resetClock,
  s06Score,
  seeded,
  setDeadline,
  setRow,
  settle,
  shot,
} from './helpers';

itHooks();

test('TC117 [008:AC-5.5] [008:AC-8.6] [008:AC-8.1] [008:AC-11.1] [003:AC-10.1] [003:AC-10.4] [003:AC-14.4] [003:AC-23.6] Lớp "Đã kết thúc": S09 "Xếp hạng cuối cùng" vẫn áp "Quá hạn · 0/100" trong khi S11/S05 không cho làm; mở lại lớp → nộp muộn được tính', async ({
  browser,
}) => {
  const gv = await gvAt(browser, '2026-10-30 09:00');
  const ids = await seeded(gv);
  const cur = await curriculum(gv, 'HSK1 Giao tiếp IT-J22', [B1, B2]);
  const s1 = cur.set('Bộ 1 · Chào hỏi');
  const s2 = cur.set('Bộ 2 · Cảm ơn');
  const sang = await newClass(gv, 'Lớp HSK1-J22 Sáng', cur.cur, [ids.hv1, ids.hv2]);
  const chieu = await newClass(gv, 'Lớp HSK1-J22 Chiều', cur.cur, [ids.hv1]);
  await setDeadline(gv, sang, s1.id, '2026-10-30');
  await setDeadline(gv, sang, s2.id, '2026-10-31');
  await setDeadline(gv, chieu, s1.id, '2026-10-31');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);
  await apiSubmitSet(hv1, sang, s1, 'AABA'); // 8
  await apiSubmitSet(hv2, sang, s1, 'ABBB'); // 5
  await apiSubmitSet(hv2, sang, s2, 'AAAA'); // 10
  await apiSubmitSet(hv1, chieu, s1, 'AAAA'); // 10
  await clockForwardTo(gv, '2026-10-30 10:00');
  await endClass(gv, sang);

  // 1. hv1 S09, "Chọn lớp".
  await openS09(hv1);
  const picker = hv1.getByRole('combobox', { name: 'Chọn lớp' });
  const names = (await picker.locator('option').allInnerTexts()).map((s) => s.trim());
  const iC = names.indexOf('Lớp HSK1-J22 Chiều');
  const iS = names.indexOf('Lớp HSK1-J22 Sáng');
  expect(iC, names.join(' | ')).toBeGreaterThanOrEqual(0);
  expect(iS, names.join(' | ')).toBeGreaterThan(iC);

  // 2. Sáng.
  await picker.selectOption(sang);
  await settle(hv1);
  await rankingSeg(hv1);
  const label = hv1.getByText('Lớp đã kết thúc · Xếp hạng cuối cùng', { exact: true });
  await expect(label).toBeVisible();
  const lb = await label.boundingBox();
  const fb = await hv1.locator('.rk-pod, .rk-lrow').first().boundingBox();
  expect(lb!.y).toBeLessThan(fb!.y);
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Một', '24,0'],
    ['2', 'Học viên Hai', '22,5'],
  ]);
  await shot(hv1, 'TC117', 2);

  // 3. Clock → 01/11/2026 00:00:15.
  await clockForwardTo(hv1, '2026-11-01 00:00:15');

  // 4. "Làm mới" on Sáng: "Xếp hạng" then "Điểm của tôi".
  await refresh(hv1);
  await expect(label).toBeVisible();
  expect((await boardRows(hv1)).map((r) => [r.rank, r.name, r.score])).toEqual([
    ['1', 'Học viên Hai', '22,5'],
    ['2', 'Học viên Một', '12,0'],
  ]);
  await shot(hv1, 'TC117', 4);
  await myScore(hv1);
  await expectRow(setRow(hv1, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'), ['Quá hạn'], '0/100');
  await expectSummary(hv1, { avgEx: '40,0', nEx: 2, score: '12,0' });
  await shot(hv1, 'TC117', 5);

  // 5. S11 "Bài 2 · 谢谢" of Sáng → "Bộ 2 · Cảm ơn" (S05).
  await hv1.goto(`${S11(sang, s2.lesson)}?tab=bai-tap`);
  await expect(
    hv1.getByText(
      'Lớp đã kết thúc ngày 30/10/2026. Bạn có thể xem lại bài học và kết quả, nhưng không thể làm bài mới.',
    ),
  ).toBeVisible();
  const row = hv1.locator('.hv-row', {
    has: hv1.locator('.hv-row__title', { hasText: /^Bộ 2 · Cảm ơn$/ }),
  });
  await expect(row).toContainText('Hạn nộp 31/10');
  await expect(row).not.toContainText('Quá hạn');
  await shot(hv1, 'TC117', 6);
  if (await row.evaluate((e) => e.tagName === 'A')) await row.click();
  else await hv1.goto(S05(sang, s2.id));
  await expect(hv1.locator('[data-screen="S05"]')).toContainText(
    'Lớp đã kết thúc — không thể làm bài mới',
  );
  await expect(hv1.getByRole('button', { name: /Bắt đầu làm|Tiếp tục làm/ })).toHaveCount(0);
  await shot(hv1, 'TC117', 7);

  // 6. GV signs in again, T04 Sáng "Mở lại lớp".
  await gvA01(gv);
  await gv.goto(T04(sang));
  await gv.getByRole('button', { name: 'Mở lại lớp' }).click();
  await gv.getByRole('alertdialog').getByRole('button', { name: 'Mở lại lớp' }).click();
  await expect(gv.getByText('Đã mở lại lớp', { exact: true })).toBeVisible();
  await expect(gv.getByText('Đang học').first()).toBeVisible();
  await shot(gv, 'TC117', 8);

  // 7. hv1 S05 Bộ 2: A, A, A, A; S09 Sáng "Làm mới".
  await hv1.goto(S05(sang, s2.id));
  await answerAndSubmitSet(hv1, sang, s2, 'AAAA');
  await expect(s06Score(hv1)).toHaveText('10 / 10 điểm (100%)');
  await expect(hv1.locator('[data-screen="S06"]')).toContainText('Nộp muộn');
  await shot(hv1, 'TC117', 9);
  await openS09(hv1, sang);
  await refresh(hv1);
  await expect(hv1.getByText('Lớp đã kết thúc · Xếp hạng cuối cùng', { exact: true })).toHaveCount(
    0,
  );
  await myScore(hv1);
  await expectRow(
    setRow(hv1, 'Bài 2 · 谢谢', 'Bộ 2 · Cảm ơn'),
    ['Đã có điểm', 'Nộp muộn'],
    '100/100',
  );
  await expectSummary(hv1, { avgEx: '90,0' });
  await rankingSeg(hv1);
  const b7 = await boardRows(hv1);
  expect([b7[0]!.rank, b7[0]!.name, b7[0]!.score]).toEqual(['1', 'Học viên Một', '27,0']);
  await shot(hv1, 'TC117', 10);
  await resetClock(gv);
});
