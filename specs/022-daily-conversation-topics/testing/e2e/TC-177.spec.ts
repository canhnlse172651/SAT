import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, playStageMistakes, story, waitPhase } from './helpers';
import { noV58 } from './v58';

test.afterEach(closeOpened);

test('[022:AC-25.3] TC-177 Khách sạn stage 1 with 1 mistake ends "Đã xong chặng 1/5: Nhận phòng" — no situation summary, no extra question', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await playStageMistakes(page, 1);
  await expect(page.getByText('Đã xong chặng 1/5: Nhận phòng', { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/Đã xong tình huống/)).toHaveCount(0);
  await page.waitForTimeout(1500);
  expect(['interlude', 'await']).toContain((await story(page)).phase);
  await expect(page.locator('.conv-option[data-state="open"]')).toHaveCount(0);
  await noV58(page);
  await evidence(page, 'TC-177', 1);
});
