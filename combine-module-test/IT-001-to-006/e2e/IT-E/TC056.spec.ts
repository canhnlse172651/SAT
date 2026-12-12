import { expect, test } from '@playwright/test';
import {
  LESSON,
  S05,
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
  submissionsDrawer,
  submitOnScreen,
  useCleanup,
} from './helpers';

useCleanup();

test('TC056 [005:AC-17.1] [003:AC-13.6] [003:AC-22.4] [005:AC-17.2] HV ở 2 lớp cùng giáo trình: nộp bộ ở lớp Sáng không ảnh hưởng lớp Chiều — làm riêng, hạn riêng, điểm riêng', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E09');
  const am = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E09 Sáng');
  const pm = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E09 Chiều');
  await setDeadline(gv, am.id, g.set, '2026-11-05');
  await setDeadline(gv, pm.id, g.set, '2026-11-06');
  const hv = await hvPage(browser, ids.hv1);
  const s06 = hv.locator('[data-screen="S06"]');

  const doIt = async (a: string, b: string) => {
    await s05(hv).getByRole('button', { name: 'Bắt đầu làm' }).click();
    await choose(hv, a);
    await expect(saveStatus(hv)).toHaveText('Đã lưu');
    await goToQuestion(hv, 2);
    await choose(hv, b);
    await expect(saveStatus(hv)).toHaveText('Đã lưu');
    const dlg = await submitOnScreen(hv);
    await dlg.getByRole('button', { name: 'Nộp bài' }).click();
  };

  // 1. Lớp Sáng: Xin chào + Cảm ơn.
  await hv.goto(S05(am.id, g.set));
  await doIt('Xin chào', 'Cảm ơn');
  await expect(s06.getByText(/^2(,0)? \/ 2(,0)? điểm \(100%\)$/)).toBeVisible();
  await shot(hv, 'TC056', 1);

  // 2. S01 → Lớp Chiều → Bài 1 → tab Bài tập.
  await hv.goto('/hv');
  await hv.getByRole('link', { name: /Lớp HSK1-E09 Chiều/ }).click();
  await hv.getByRole('link', { name: new RegExp(LESSON) }).click();
  await hv.getByRole('tab', { name: /Bài tập/ }).click();
  await expect(setRow(hv)).toContainText('Hạn nộp 06/11');
  await expect(setRow(hv)).toContainText('Chưa làm');
  await expect(setRow(hv)).not.toContainText('Đã hoàn thành');
  await shot(hv, 'TC056', 2);

  // 3. A new attempt in Lớp Chiều: Tạm biệt + Cảm ơn.
  await setRow(hv).click();
  await s05(hv).getByRole('button', { name: 'Bắt đầu làm' }).click();
  await expect(hv.getByRole('radio', { checked: true })).toHaveCount(0);
  await goToQuestion(hv, 1);
  await choose(hv, 'Tạm biệt');
  await expect(saveStatus(hv)).toHaveText('Đã lưu');
  await goToQuestion(hv, 2);
  await expect(hv.getByRole('radio', { checked: true })).toHaveCount(0);
  await choose(hv, 'Cảm ơn');
  await expect(saveStatus(hv)).toHaveText('Đã lưu');
  const dlg = await submitOnScreen(hv);
  await dlg.getByRole('button', { name: 'Nộp bài' }).click();
  await expect(s06.getByText(/^1(,0)? \/ 2(,0)? điểm \(50%\)$/)).toBeVisible();
  await shot(hv, 'TC056', 3);

  // 4. Lớp Sáng is unchanged.
  await openExerciseTab(hv, am.id, g.les);
  await expect(setRow(hv)).toContainText(/Đã hoàn thành · 2(,0)? ?\/ ?2(,0)?/);
  await shot(hv, 'TC056', 4);

  // 5. The two drawers.
  let drawer = await submissionsDrawer(gv, am.id);
  await expect(drawer.getByRole('row')).toHaveCount(2); // header + 1
  await expect(drawer.getByRole('row', { name: /Học viên Một/ })).toContainText(/2(,0)? \/ 2(,0)?/);
  await shot(gv, 'TC056', 5);
  drawer = await submissionsDrawer(gv, pm.id);
  await expect(drawer.getByRole('row')).toHaveCount(2);
  await expect(drawer.getByRole('row', { name: /Học viên Một/ })).toContainText(/1(,0)? \/ 2(,0)?/);
  await shot(gv, 'TC056', '5b');
});
