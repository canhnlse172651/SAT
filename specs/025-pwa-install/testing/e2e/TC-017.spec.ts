import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvPage, installButton, offerInstall, promptCalls } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-3.1] TC-017 "Cài ứng dụng" with an offer opens the browser install dialog (prompt()) within 1 s', async ({ browser }) => {
  const { page } = await hvPage(browser);
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await offerInstall(page, 'dismissed');
  const btn = installButton(page);
  await expect(btn).toBeVisible();
  await btn.evaluate((el) =>
    el.addEventListener('pointerdown', () => ((window as any).__clickAt = performance.now()), { capture: true, once: true }),
  );
  // 1. Chọn "Cài ứng dụng"
  await btn.click();
  await expect.poll(async () => (await promptCalls(page)).length, { timeout: 2000 }).toBe(1);
  const [called] = await promptCalls(page);
  const clickAt = await page.evaluate(() => (window as any).__clickAt as number);
  console.log('TC-017 prompt() after', (called! - clickAt).toFixed(1), 'ms');
  expect(called! - clickAt).toBeLessThanOrEqual(1000);
  await evidence(page, 'TC-017', 1);
});
