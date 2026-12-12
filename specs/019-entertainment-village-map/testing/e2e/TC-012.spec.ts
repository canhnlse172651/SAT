import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, label, newHv, openMap, quizRound, setBalance, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-3.3] TC-012 everything S22 offered is on S26 / the runner lobby (no "Chế độ chơi")', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 500);
  await quizRound(page);
  // 1. S26: balance, "Lịch sử xu", "Cửa hàng", "AI là triệu phú" (+ "Đang chơi dở" while a round is open)
  await openMap(page);
  await expect(page.locator('.village-bar__balance')).toHaveText('450 xu');
  await expect(page.getByRole('button', { name: 'Lịch sử xu' })).toBeVisible();
  await expect(label(page, 'store')).toHaveCount(1);
  await expect(label(page, 'quiz')).toContainText('AI là triệu phú');
  await expect(label(page, 'quiz')).toContainText('Đang chơi dở');
  await evidence(page, 'TC-012', 1);
  // 2. the runner lobby
  await label(page, 'runner').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/giai-tri\/chay-cung-chibi$/, { timeout: 20_000 });
  await expect(page.getByLabel('Cấp HSK')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/^Hôm nay: \d+\/300 xu$/)).toBeVisible();
  await expect(page.getByText(/^Kỷ lục/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cách chơi' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeVisible();
  await expect(page.getByText('Chế độ chơi')).toHaveCount(0);
  await expect(page.getByText('Chế độ đơn giản')).toHaveCount(0);
  await expect(page.getByRole('radio', { name: '3D' })).toHaveCount(0);
  await evidence(page, 'TC-012', 2);
  // no S22 page any more: its old address opens S26
  await page.goto('/tu-hoc/tro-choi');
  await expect(page).toHaveURL(/\/giai-tri$/);
});
