import { expect, test } from '@playwright/test';
import {
  S05,
  S06,
  T04,
  choose,
  clockTo,
  curriculum,
  deadlineButton,
  deadlinePopover,
  goToQuestion,
  gvPage,
  hvPage,
  newClass,
  openExerciseTab,
  pickDay,
  reloginGv,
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

test('TC053 [005:AC-23.5] [003:AC-21.3] [003:AC-23.3] [005:AC-17.5] Dời hạn sang 02/11/2026 sau khi đã quá hạn → HV chưa làm về "Chưa làm", bài nộp muộn trước đó không còn "Nộp muộn"', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E06');
  const cls = await newClass(gv, g.cur, [ids.hv1, ids.hv2], 'Lớp HSK1-E06 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-10-30');
  const hv1 = await hvPage(browser, ids.hv1);
  const hv2 = await hvPage(browser, ids.hv2);

  // 1. 31/10/2026 09:00; hv2 does and submits the set.
  await clockTo(gv, '2026-10-31T09:00:00');
  await hv2.goto(S05(cls.id, g.set));
  await s05(hv2).getByRole('button', { name: 'Bắt đầu làm' }).click();
  await choose(hv2, 'Xin chào');
  await expect(saveStatus(hv2)).toHaveText('Đã lưu');
  await goToQuestion(hv2, 2);
  await choose(hv2, 'Cảm ơn');
  await expect(saveStatus(hv2)).toHaveText('Đã lưu');
  const dlg = await submitOnScreen(hv2);
  await dlg.getByRole('button', { name: 'Nộp bài' }).click();
  const s06 = hv2.locator('[data-screen="S06"]');
  await expect(
    s06.getByText('Nộp muộn sau hạn 23:59 30/10/2026 · vẫn được tính điểm đầy đủ'),
  ).toBeVisible();
  await expect(s06.getByText(/^2(,0)? \/ 2(,0)? điểm \(100%\)$/)).toBeVisible();
  const submittedLine = (await s06.getByText(/^nộp lúc /).innerText()).trim();
  await shot(hv2, 'TC053', 1);

  // 2. hv1: S11 tab Bài tập.
  await openExerciseTab(hv1, cls.id, g.les);
  await expect(setRow(hv1)).toContainText('Quá hạn');
  await expect(setRow(hv1)).toContainText('Hạn nộp 30/10');
  await shot(hv1, 'TC053', 2);

  // 3. GV (signed in again): T04 → "30/10/2026" → 02/11/2026 → "Áp dụng".
  await reloginGv(gv);
  await gv.goto(T04(cls.id, 'noi-dung'));
  await expect(deadlineButton(gv)).toHaveText('30/10/2026');
  await deadlineButton(gv).click();
  const pop = deadlinePopover(gv);
  await pickDay(pop, '2026-11-02');
  await pop.getByRole('button', { name: 'Áp dụng' }).click();
  await expect(deadlineButton(gv)).toHaveText('02/11/2026');
  await expect(
    gv.getByText('Đã đặt hạn nộp 23:59 02/11/2026. Nhắc học viên chưa làm lúc 08:00 ngày hạn.', {
      exact: true,
    }),
  ).toBeVisible();
  await shot(gv, 'TC053', 3);

  // 4. ≥ 5 s later hv1 reloads S11 and opens S05.
  await hv1.waitForTimeout(5000);
  await hv1.reload();
  await expect(setRow(hv1)).toContainText('Hạn nộp 02/11');
  await expect(setRow(hv1)).toContainText('Chưa làm');
  await expect(setRow(hv1)).not.toContainText('Quá hạn');
  await setRow(hv1).click();
  const main = s05(hv1);
  await expect(main.getByText('Hạn nộp 02/11', { exact: true })).toBeVisible();
  await expect(main.locator('.hv-row__chips .chip').first()).toHaveText('Chưa làm');
  await expect(main.getByText('Quá hạn')).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Bắt đầu làm' })).toBeVisible();
  await shot(hv1, 'TC053', 4);

  // 5. hv2: S11 → set (S06).
  await openExerciseTab(hv2, cls.id, g.les);
  await expect(setRow(hv2)).toContainText(/Đã hoàn thành · 2(,0)? ?\/ ?2(,0)?/);
  await expect(setRow(hv2)).not.toContainText('Nộp muộn');
  await setRow(hv2).click();
  await expect(hv2).toHaveURL(new RegExp(`${S06(cls.id, g.set)}$`));
  await expect(s06.getByText(/^2(,0)? \/ 2(,0)? điểm \(100%\)$/)).toBeVisible();
  await expect(s06.getByText(/^nộp lúc /)).toHaveText(submittedLine);
  await expect(s06.getByText('Nộp muộn')).toHaveCount(0);
  await shot(hv2, 'TC053', 5);
});
