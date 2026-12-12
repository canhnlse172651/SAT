import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, historyText, newHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-7.3] TC-038 "Xem nghĩa" on line 1 of the history shows only that meaning, the switch stays off', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  for (let i = 0; i < 100 && (await story(page)).turn < 2; i++) {
    const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
    if (await right.isVisible().catch(() => false)) await right.click();
    await page.waitForTimeout(200);
  }
  await historyText(page);
  const lines = page.locator('.story-history__line');
  expect(await lines.count()).toBeGreaterThan(1);
  await expect(page.locator('.story-history .story-line__vi')).toHaveCount(0);
  await lines.first().getByRole('button', { name: 'Xem nghĩa' }).click();
  await expect(lines.first().locator('.story-line__vi')).toBeVisible();
  await expect(page.locator('.story-history .story-line__vi')).toHaveCount(1);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await expect(page.getByRole('switch', { name: 'Nghĩa' })).toHaveAttribute('aria-checked', 'false');
  await evidence(page, 'TC-038', 1);
});
