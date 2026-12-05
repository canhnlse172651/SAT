import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, setOption, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-7.2] TC-132 "Pinyin" off / "Nghĩa" on in Khách sạn apply to S31 Sân bay too', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  expect(await setOption(page, 'Pinyin', false)).toBe(true);
  expect(await setOption(page, 'Nghĩa', true)).toBe(true);
  // 2. Sân bay → "Tùy chọn"
  await page.goto(TOPIC('san-bay'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await expect(page.getByRole('switch', { name: 'Pinyin' })).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByRole('switch', { name: 'Nghĩa' })).toHaveAttribute('aria-checked', 'true');
  await evidence(page, 'TC-132', 1);
  await page.keyboard.press('Escape');
  // bubbles follow the settings
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage'], 30_000);
  const bubble = page.locator('.story-bubble').first();
  await expect(bubble.locator('.story-line__han')).toBeVisible({ timeout: 20_000 });
  await expect(bubble.locator('.story-line__py')).toHaveCount(0);
  await expect(bubble.locator('.story-line__vi')).toBeVisible();
  await expect(bubble.locator('.story-line__vi')).not.toBeEmpty();
  await evidence(page, 'TC-132', 2);
});
