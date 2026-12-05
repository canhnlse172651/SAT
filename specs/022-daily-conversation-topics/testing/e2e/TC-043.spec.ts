/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, TOPIC, closeOpened, evidence, newHv, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-8.5] TC-043 reading stops at once when an option is chosen and when "Quay lại" is pressed', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, voice: true, voiceEndMs: 3000 });
  await page.goto(TOPIC('khach-san'));
  await waitPhase(page, ['await']);
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage']);
  const opt = page.locator('.conv-option[data-state="open"]').first();
  await expect(opt).toBeVisible({ timeout: 30_000 });
  // 1. a line is being read (3 s): choose an option
  await page.locator('.story-bubble').getByRole('button', { name: 'Nghe', exact: true }).click();
  await page.evaluate(() => ((window as any).__spoken = ['mark']));
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click();
  await page.waitForTimeout(150);
  const s1 = await page.evaluate(() => (window as any).__spoken);
  console.log('[TC-043] 1', JSON.stringify(s1));
  expect(s1[1], 'cancel right after the choice').toBe('cancel');
  // 2. reading again, then "Quay lại"
  await page.waitForTimeout(500);
  const listen = page.locator('.story-bubble').getByRole('button', { name: 'Nghe', exact: true });
  if (await listen.isVisible().catch(() => false)) await listen.click();
  await page.evaluate(() => ((window as any).__spoken = ['mark']));
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await page.waitForTimeout(150);
  const s2 = await page.evaluate(() => (window as any).__spoken ?? []);
  console.log('[TC-043] 2', JSON.stringify(s2));
  expect(s2).toContain('cancel');
  await evidence(page, 'TC-043', 1);
});
