/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, seedHv, story, waitPhase } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-21.5] TC-128 a slow device (< 20 fps): continuous motion stops, no error, everything usable', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await page.goto('/giai-tri/nha-hang');
  await waitPhase(page, ['await', 'stage', 'finished', 'review'], 60_000);
  if ((await story(page)).phase !== 'await') {
    await page.getByRole('button', { name: 'Tùy chọn' }).click();
    await page.getByRole('button', { name: 'Bắt đầu lại từ đầu' }).click();
    const ok = page.getByRole('button', { name: 'Bắt đầu lại', exact: true });
    if (await ok.isVisible().catch(() => false)) await ok.click();
    await waitPhase(page, ['await']);
  }
  expect((await story(page)).still).toBe(false);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 20 });
  // 1. wait > 5 s
  await expect.poll(async () => (await story(page)).still, { timeout: 60_000, intervals: [1000] }).toBe(true);
  await page.waitForTimeout(5500);
  expect((await story(page)).still).toBe(true);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByText(/lỗi|Không tải được/i)).toHaveCount(0);
  // functions still usable
  await page.getByRole('button', { name: /^Nói chuyện với / }).last().click();
  await waitPhase(page, ['stage'], 120_000);
  await page.locator('.conv-option[data-right="true"][data-state="open"]').click({ timeout: 120_000 });
  await expect.poll(async () => (await story(page)).turn, { timeout: 120_000 }).toBeGreaterThan(0);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await evidence(page, 'TC-128', 1);
});
