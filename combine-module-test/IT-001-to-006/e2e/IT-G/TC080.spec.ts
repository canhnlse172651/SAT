import { expect, test } from '@playwright/test';
import {
  S05,
  SEED,
  SEED_PW,
  advanceClock,
  choose,
  curriculum,
  goToQuestion,
  gvPage,
  hvPage,
  newClass,
  resetClock,
  s05,
  saveStatus,
  seedIds,
  setDeadline,
  shot,
  uiLogin,
  useCleanup,
} from './helpers';

useCleanup();

test('TC080 [001:AC-5.3] [001:AC-5.4] [001:AC-5.5] [005:AC-14.7] Phiên HV hết hạn sau 30 ngày không thao tác khi đang làm S05 → A01, đăng nhập lại quay về đúng S05 và câu trả lời còn nguyên', async ({
  browser,
}) => {
  const gv = await gvPage(browser);
  const ids = await seedIds(gv);
  const g = await curriculum(gv, 'G10');
  const cls = await newClass(gv, g.cur, [ids.hv2], 'Lớp HSK1-G10 Sáng');
  await setDeadline(gv, cls.id, g.set, '2026-12-15');
  const hv = await hvPage(browser, ids.hv2);
  const main = s05(hv);
  await hv.goto(S05(cls.id, g.set));
  await main.getByRole('button', { name: 'Bắt đầu làm' }).click();
  await choose(hv, 'Xin chào');
  await expect(saveStatus(hv)).toHaveText('Đã lưu');
  await goToQuestion(hv, 2);
  await hv.waitForTimeout(1200);
  await shot(hv, 'TC080', 0);

  // 1. +30 days + 1 minute.
  await resetClock(gv);
  await advanceClock(gv, 2592060000);
  await expect(main.getByText('Câu 2/2', { exact: true })).toBeVisible();
  await expect(hv).toHaveURL(new RegExp(`${S05(cls.id, g.set)}$`));
  await shot(hv, 'TC080', 1);

  // 2. "Cảm ơn".
  await choose(hv, 'Cảm ơn');
  await expect(hv).toHaveURL(/\/dang-nhap/, { timeout: 10_000 });
  await expect(hv.getByText('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')).toBeVisible();
  await shot(hv, 'TC080', 2);

  // 3. Sign in again → S05.
  await uiLogin(hv, SEED.hv2, SEED_PW);
  await expect(hv).toHaveURL(new RegExp(`${S05(cls.id, g.set)}$`));
  await expect(main.getByText('Hạn nộp 15/12', { exact: true })).toBeVisible();
  await expect(main.locator('.hv-row__chips .chip').first()).toHaveText('Đang làm');
  await shot(hv, 'TC080', 3);

  // 4. "Tiếp tục làm" → Câu 1.
  await main.getByRole('button', { name: 'Tiếp tục làm' }).click();
  await goToQuestion(hv, 1);
  await expect(hv.getByRole('radio', { name: /Xin chào$/ })).toBeChecked();
  await goToQuestion(hv, 2);
  await expect(hv.getByRole('radio', { checked: true })).toHaveCount(0);
  await shot(hv, 'TC080', 4);
});
