import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, afterInterlude, closeOpened, evidence, newHv, playStage, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-5.4] TC-029 Ga tàu: the end of stage 1 shows "Đã xong chặng 1/3: Mua vé tàu", "Xem tổng kết" only after stage 3', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('ga-tau-san-bay'));
  await waitPhase(page, ['await']);
  await playStage(page);
  await expect(page.locator('.story-panel__notice', { hasText: 'Đã xong chặng 1/3: Mua vé tàu' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Xem tổng kết' })).toHaveCount(0);
  await evidence(page, 'TC-029', 1);
  await afterInterlude(page);
  await playStage(page);
  await afterInterlude(page);
  await playStage(page);
  const review = page.getByRole('button', { name: 'Xem tổng kết' });
  await expect(review).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.story-panel').last().getByRole('button', { name: 'Xem tổng kết' })).toBeVisible();
  await expect(page.locator('[data-screen="S30"]')).toHaveCount(0);
  await evidence(page, 'TC-029', 2);
});
