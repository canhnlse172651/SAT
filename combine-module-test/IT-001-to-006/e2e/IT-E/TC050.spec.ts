import { expect, test } from '@playwright/test';
import {
  S05,
  clockTo,
  curriculum,
  gvPage,
  hvPage,
  newClass,
  openExerciseTab,
  reloginGv,
  s05,
  seedIds,
  setDeadline,
  setRow,
  shot,
  startAndSave,
  submissionsDrawer,
  submitOnScreen,
  useCleanup,
} from './helpers';

useCleanup();

test('TC050 [005:AC-23.1] [005:AC-23.2] [003:AC-23.3] [003:AC-23.4] [005:AC-16.2] Lượt làm dở qua mốc 00:00:00 31/10 → "Quá hạn" rồi nộp được, bài nộp "Nộp muộn" vẫn tính điểm đầy đủ (S06 + T04)', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E03');
  const cls = await newClass(gv, g.cur, [ids.hv2], 'Lớp HSK1-E03 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-10-30');
  const hv = await hvPage(browser, ids.hv2);
  await startAndSave(hv, cls.id, g.set, g.content, ['Xin chào', 'Cảm ơn']);
  const main = s05(hv);
  const chip = main.locator('.hv-row__chips .chip').first();

  // 1. 30/10/2026 23:59:30.
  await clockTo(gv, '2026-10-30T23:59:30');
  await hv.goto(S05(cls.id, g.set));
  await expect(main.getByText('Hạn hôm nay', { exact: true })).toBeVisible();
  await expect(chip).toHaveText('Đang làm');
  await expect(main.getByRole('button', { name: 'Tiếp tục làm' })).toBeVisible();
  await shot(hv, 'TC050', 1);

  // 2. 31/10/2026 00:00:00: S05 and S11.
  await clockTo(gv, '2026-10-31T00:00:00');
  await hv.goto(S05(cls.id, g.set));
  await expect(chip).toHaveText('Quá hạn');
  await expect(main.getByText('Hạn nộp 30/10', { exact: true })).toBeVisible();
  await expect(main.getByText('Đang làm', { exact: true })).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Tiếp tục làm' })).toBeVisible();
  await shot(hv, 'TC050', 2);
  await openExerciseTab(hv, cls.id, g.les);
  await expect(setRow(hv)).toContainText('Quá hạn');
  await expect(setRow(hv)).toContainText('Hạn nộp 30/10');
  await expect(setRow(hv)).not.toContainText('Đang làm');
  await shot(hv, 'TC050', '2b');

  // 3. S05 → "Tiếp tục làm" → "Nộp bài" → "Nộp bài".
  await hv.goto(S05(cls.id, g.set));
  await main.getByRole('button', { name: 'Tiếp tục làm' }).click();
  const dlg = await submitOnScreen(hv);
  await dlg.getByRole('button', { name: 'Nộp bài' }).click();
  const s06 = hv.locator('[data-screen="S06"]');
  await expect(s06.getByText('Nộp muộn', { exact: true })).toBeVisible();
  await expect(
    s06.getByText('Nộp muộn sau hạn 23:59 30/10/2026 · vẫn được tính điểm đầy đủ'),
  ).toBeVisible();
  await expect(s06.getByText(/^2(,0)? \/ 2(,0)? điểm \(100%\)$/)).toBeVisible();
  await shot(hv, 'TC050', 3);

  // 4. S11 tab Bài tập.
  await openExerciseTab(hv, cls.id, g.les);
  await expect(setRow(hv)).toContainText(/Đã hoàn thành · 2(,0)? ?\/ ?2(,0)?/);
  await expect(setRow(hv)).toContainText('Nộp muộn');
  await expect(setRow(hv)).not.toContainText('Quá hạn');
  await shot(hv, 'TC050', 4);

  // 5. GV: T04 → Nội dung → "Bài nộp".
  await reloginGv(gv);
  const drawer = await submissionsDrawer(gv, cls.id);
  const r = drawer.getByRole('row', { name: /Học viên Hai/ });
  await expect(r).toContainText('31/10/2026 00:00');
  await expect(r).toContainText(/2(,0)? \/ 2(,0)?/);
  await expect(r).toContainText('Nộp muộn');
  await shot(gv, 'TC050', 5);
});
