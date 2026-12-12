import { expect, test } from '@playwright/test';
import {
  LESSON,
  S02,
  S05,
  S06,
  choose,
  curriculum,
  goToQuestion,
  gvPage,
  hvPage,
  newClass,
  openExerciseTab,
  s05,
  saveStatus,
  seedIds,
  setDeadline,
  setRow,
  shot,
  submitOnScreen,
  useCleanup,
} from './helpers';

useCleanup();

const DONE = 'Bài đã nộp — mỗi bộ bài tập chỉ làm một lần';

test('TC055 [005:AC-14.9] [005:AC-17.7] [003:AC-19.7] [005:AC-17.1] Một lượt làm mỗi bộ mỗi lớp: nộp ở tab A rồi tiếp tục ở tab B → "Bài đã nộp — mỗi bộ bài tập chỉ làm một lần", S05/S11 không có lối làm lại', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E08');
  const cls = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E08 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-11-05');
  const tabA = await hvPage(browser, ids.hv1);

  // 1. Tab A: S05 → "Bắt đầu làm" → "Xin chào".
  await tabA.goto(S05(cls.id, g.set));
  await s05(tabA).getByRole('button', { name: 'Bắt đầu làm' }).click();
  await choose(tabA, 'Xin chào');
  await expect(saveStatus(tabA)).toHaveText('Đã lưu');
  await expect(s05(tabA).getByText('你好?')).toBeVisible();
  await shot(tabA, 'TC055', 1);

  // 2. Tab B (same browser): same S05 → "Tiếp tục làm".
  const tabB = await tabA.context().newPage();
  tabB.on('dialog', (d) => void (d.type() === 'beforeunload' ? d.accept() : d.dismiss()));
  await tabB.goto(S05(cls.id, g.set));
  await expect(s05(tabB).locator('.hv-row__chips .chip').first()).toHaveText('Đang làm');
  await s05(tabB).getByRole('button', { name: 'Tiếp tục làm' }).click();
  await goToQuestion(tabB, 1);
  await expect(tabB.getByRole('radio', { name: /Xin chào$/ })).toBeChecked();
  await shot(tabB, 'TC055', 2);

  // 3. Tab A submits.
  const dlg = await submitOnScreen(tabA);
  await dlg.getByRole('button', { name: 'Nộp bài' }).click();
  await expect(tabA).toHaveURL(new RegExp(`${S06(cls.id, g.set)}$`));
  const s06 = tabA.locator('[data-screen="S06"]');
  await expect(s06.getByText(/^1(,0)? \/ 2(,0)? điểm \(50%\)$/)).toBeVisible();
  await expect(s06.getByText(DONE)).toBeVisible();
  await shot(tabA, 'TC055', 3);

  // 4. Tab B: Câu 2 → "Cảm ơn".
  await goToQuestion(tabB, 2);
  await choose(tabB, 'Cảm ơn');
  await expect(s05(tabB).getByRole('alert').filter({ hasText: DONE })).toBeVisible();
  await expect(s05(tabB).getByRole('link', { name: 'Xem lại bài làm' })).toBeVisible();
  await shot(tabB, 'TC055', 4);

  // 5. Tab B opens S05 again.
  await tabB.goto(S05(cls.id, g.set));
  const main = s05(tabB);
  await expect(main.locator('.hv-row__chips .chip').first()).toHaveText(
    /^Đã hoàn thành · 1(,0)? \/ 2(,0)?$/,
  );
  await expect(main.getByRole('definition').nth(2)).toHaveText(/^1(,0)? \/ 2(,0)?$/);
  await expect(main.getByRole('link', { name: 'Xem lại bài làm' })).toBeVisible();
  for (const n of ['Bắt đầu làm', 'Tiếp tục làm', 'Làm lại']) {
    await expect(main.getByRole('button', { name: n })).toHaveCount(0);
    await expect(main.getByRole('link', { name: n })).toHaveCount(0);
  }
  await shot(tabB, 'TC055', 5);

  // 6. S02 then S11 tab Bài tập.
  await tabB.goto(S02(cls.id));
  await expect(tabB.getByRole('link', { name: new RegExp(LESSON) })).toBeVisible();
  await expect(tabB.getByText(/Làm lại|Bắt đầu làm/)).toHaveCount(0);
  await openExerciseTab(tabB, cls.id, g.les);
  await expect(setRow(tabB)).toContainText(/Đã hoàn thành · 1(,0)? ?\/ ?2(,0)?/);
  await expect(setRow(tabB)).toHaveAttribute('href', new RegExp(`${S06(cls.id, g.set)}$`));
  await expect(tabB.getByText(/Làm lại|Bắt đầu làm/)).toHaveCount(0);
  await shot(tabB, 'TC055', 6);
});
