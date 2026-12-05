import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, playStage, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-8.4] TC-042 no Chinese voice: no "Nghe" / "Nghe chậm" / "Tự động đọc", the notice line, the stage can be learnt', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // a device without any Chinese voice (the real machine may have one): no voices at all
  await page.addInitScript(() => {
    const s = window.speechSynthesis;
    if (s) Object.defineProperty(s, 'getVoices', { value: () => [], configurable: true });
  });
  await page.goto(TOPIC('ga-tau-san-bay'));
  await waitPhase(page, ['await']);
  await expect(page.getByText('Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ.')).toBeVisible();
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await expect(page.getByRole('switch', { name: 'Tự động đọc' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  await expect(page.locator('.story-bubble')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Nghe( chậm)?$/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Nghe phương án/ })).toHaveCount(0);
  await playStage(page);
  await expect(page.locator('.story-panel__notice', { hasText: /^Đã xong chặng 1\/3/ })).toBeVisible();
  await evidence(page, 'TC-042', 1);
});
