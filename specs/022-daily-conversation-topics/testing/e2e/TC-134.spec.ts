import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, playStage, stagesViaApi, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-8.4] TC-134 no Mandarin voice: the text-only line; no "Nghe" / "Nghe chậm" anywhere, no "Tự động đọc"', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.addInitScript(() => {
    const s = window.speechSynthesis;
    if (s) Object.defineProperty(s, 'getVoices', { value: () => [], configurable: true });
  });
  await stagesViaApi(page, 'nha-hang', 4);
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await']);
  await expect(page.getByText('Thiết bị của bạn chưa có giọng đọc tiếng Trung, nên chỉ hiển thị chữ.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await expect(page.getByRole('switch', { name: 'Pinyin' })).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Tự động đọc' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage'], 30_000);
  await expect(page.locator('.story-bubble .story-line__han')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(3, { timeout: 30_000 });
  await expect(page.getByRole('button', { name: /^Nghe/ })).toHaveCount(0);
  await evidence(page, 'TC-134', 1);
  await playStage(page);
  await page.getByRole('button', { name: 'Xem tổng kết' }).click();
  await expect(page.locator('.story-review')).toBeVisible();
  for (const tab of await page.getByRole('tab').all()) {
    await tab.click();
    await expect(page.getByRole('button', { name: /^Nghe/ })).toHaveCount(0);
  }
  await expect(page.getByRole('button', { name: /^Nghe/ })).toHaveCount(0);
  await evidence(page, 'TC-134', 2);
});
