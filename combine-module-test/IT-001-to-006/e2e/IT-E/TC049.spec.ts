import { expect, test } from '@playwright/test';
import {
  S05,
  S11,
  SET_TITLE,
  choose,
  clockTo,
  curriculum,
  gvPage,
  goToQuestion,
  hvPage,
  newClass,
  reloginGv,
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

test('TC049 [005:AC-23.1] [003:AC-23.2] [005:AC-16.2] [003:AC-19.3] Nộp lúc 23:59:00 ngày hạn 30/10/2026 → đúng hạn: S06, S11 và drawer "Bài nộp" ở T04 không có "Nộp muộn"', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'E02');
  const cls = await newClass(gv, g.cur, [ids.hv1], 'Lớp HSK1-E02 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-10-30');
  const hv = await hvPage(browser, ids.hv1);
  const main = s05(hv);

  // 1. S05 → "Bắt đầu làm", Câu 1 "Xin chào", Câu 2 "Cảm ơn" (each: "Đang lưu…" then "Đã lưu").
  await hv.goto(S05(cls.id, g.set));
  await expect(main.getByText('Hạn hôm nay', { exact: true })).toBeVisible();
  await main.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await choose(hv, 'Xin chào');
  await expect(main.getByText('Đang lưu…')).toBeVisible();
  await expect(saveStatus(hv)).toHaveText('Đã lưu');
  await goToQuestion(hv, 2);
  await choose(hv, 'Cảm ơn');
  await expect(main.getByText('Đang lưu…')).toBeVisible();
  await expect(saveStatus(hv)).toHaveText('Đã lưu');
  await shot(hv, 'TC049', 1);

  // 2. Server clock 30/10/2026 23:59:00 VN, reload S05.
  await clockTo(gv, '2026-10-30T23:59:00');
  await hv.goto(S05(cls.id, g.set));
  await expect(main.getByText('Hạn hôm nay', { exact: true })).toBeVisible();
  await expect(main.locator('.hv-row__chips .chip').first()).toHaveText('Đang làm');
  await expect(main.getByText('Quá hạn')).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Tiếp tục làm' })).toBeVisible();
  await shot(hv, 'TC049', 2);

  // 3. "Tiếp tục làm" → "Nộp bài" → "Nộp bài" (within 30 s).
  await main.getByRole('button', { name: 'Tiếp tục làm' }).click();
  const dlg = await submitOnScreen(hv);
  await expect(dlg).toContainText('Bạn đã hoàn thành tất cả câu hỏi');
  await dlg.getByRole('button', { name: 'Nộp bài' }).click();
  const s06 = hv.locator('[data-screen="S06"]');
  await expect(s06.getByRole('heading', { name: SET_TITLE })).toBeVisible();
  await expect(s06.getByText('nộp lúc 30/10/2026 23:59')).toBeVisible();
  await expect(s06.getByText(/^2(,0)? \/ 2(,0)? điểm \(100%\)$/)).toBeVisible();
  await expect(s06.getByText('Bài đã nộp — mỗi bộ bài tập chỉ làm một lần')).toBeVisible();
  await expect(s06.getByText('Nộp muộn')).toHaveCount(0);
  await shot(hv, 'TC049', 3);

  // 4. "Về trang bài" → S11 tab Bài tập.
  await s06.getByRole('link', { name: 'Về trang bài' }).click();
  await expect(hv).toHaveURL(new RegExp(`${S11(cls.id, g.les)}`));
  const row = setRow(hv);
  await expect(row).toContainText(/Đã hoàn thành · 2(,0)? ?\/ ?2(,0)?/);
  await expect(row).not.toContainText('Nộp muộn');
  await expect(row).not.toContainText('Hạn hôm nay');
  await expect(row).not.toContainText('Quá hạn');
  await shot(hv, 'TC049', 4);

  // 5. GV (signed in again after the clock move): T04 → Nội dung → "Bài nộp".
  await reloginGv(gv);
  const drawer = await submissionsDrawer(gv, cls.id);
  const r = drawer.getByRole('row', { name: /Học viên Một/ });
  await expect(r).toContainText('30/10/2026 23:59');
  await expect(r).toContainText(/2(,0)? \/ 2(,0)?/);
  await expect(r).not.toContainText('Nộp muộn');
  await shot(gv, 'TC049', 5);
});
