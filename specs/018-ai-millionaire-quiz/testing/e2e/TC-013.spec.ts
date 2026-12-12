import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, openS25, quizState, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-2.4] TC-013 Không phím / nút nào mở "Đặt cược" trước bước 8; tải lại bắt đầu ở bước 1', async () => {
  const { page } = await newHv({ balance: 100 });
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  // Tab through every control of step 1 (without activating "Tiếp" / "Thoát")
  const seen: string[] = [];
  for (let k = 0; k < 12; k++) {
    await page.keyboard.press('Tab');
    seen.push(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.innerText || document.activeElement?.getAttribute('aria-label') || ''));
  }
  await page.keyboard.press('Escape');
  await page.locator('.quiz-rules__text').click();
  await page.keyboard.press('Enter');
  for (const k of ['1', '2', '3', '4', 'a', 'd']) await page.keyboard.press(k);
  await page.waitForTimeout(500);
  expect((await quizState(page)).panel).toBe('rules');
  await expect(page.getByRole('heading', { name: 'Đặt cược' })).toHaveCount(0);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8');
  // reload at step 5
  for (let i = 0; i < 4; i++) await btn(page, 'Tiếp').click();
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 5/8');
  await page.reload();
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  await evidence(page, 'TC-013', 1);
  console.log('tab order', seen.join(' | '));
});
