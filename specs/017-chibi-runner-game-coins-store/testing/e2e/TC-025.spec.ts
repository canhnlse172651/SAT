import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, lives, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-4.2] TC-025 HUD: mạng 3, xu, "{d} m" tăng, "Tạm dừng"; biểu ngữ sau 10 giây', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page);
  await bot.until(() => bot.runMs >= 1000);
  await page.waitForTimeout(200);
  expect(await lives(page)).toBe(3);
  await expect(page.locator('.run-hud__coins')).toHaveAttribute('aria-label', /^Xu: \d+$/);
  const d1 = Number((await page.locator('.run-hud__distance').innerText()).replace(' m', ''));
  await expect(page.locator('.run-hud__distance')).toHaveText(/^\d+ m$/);
  await expect(page.getByRole('button', { name: 'Tạm dừng' })).toBeVisible();
  await expect(page.locator('.run-hud__banner')).toHaveCount(0);
  await evidence(page, 'TC-025', 1);
  await bot.until(() => bot.runMs >= 9500);
  await page.waitForTimeout(200);
  await expect(page.locator('.run-hud__banner')).toHaveCount(0);
  await bot.until(() => bot.runMs >= 10_300);
  await page.waitForTimeout(300);
  await expect(page.locator('.run-hud__banner')).toBeVisible();
  const d10 = Number((await page.locator('.run-hud__distance').innerText()).replace(' m', ''));
  expect(d10).toBeGreaterThan(d1);
  await evidence(page, 'TC-025', 2);
});
