/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-8.3] TC-041 "Tự động đọc" on by default reads new lines and the chosen reply; off is kept after a reload', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true });
  await page.goto(TOPIC('tra-sua-ca-phe'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await expect(page.getByRole('switch', { name: 'Tự động đọc' })).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const right = page.locator('.conv-option[data-right="true"][data-state="open"]');
  await expect(right).toBeVisible({ timeout: 30_000 });
  const first = (await page.locator('.story-bubble .story-line__han').innerText()).trim();
  const reply = (await right.locator('.conv-option__han').innerText()).trim();
  await right.click();
  await page.waitForTimeout(1500);
  const texts = (await page.evaluate(() => (window as any).__spoken)).filter((x: any) => x !== 'cancel').map((x: any) => x.text);
  console.log('[TC-041]', texts);
  expect(texts).toContain(first);
  expect(texts).toContain(reply);
  await evidence(page, 'TC-041', 1);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await page.getByRole('switch', { name: 'Tự động đọc' }).click();
  await page.reload();
  await waitPhase(page, ['await', 'stage']);
  await page.getByRole('button', { name: 'Tùy chọn' }).click();
  await expect(page.getByRole('switch', { name: 'Tự động đọc' })).toHaveAttribute('aria-checked', 'false');
  await evidence(page, 'TC-041', 2);
});
