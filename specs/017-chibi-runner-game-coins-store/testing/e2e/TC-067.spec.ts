import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, evidence, gameState, newHv, serverClockReset, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.11] TC-067 lượt kết thúc sau 24 giờ 59 phút: được ghi nhận', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  try {
    await start3d(page);
    const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
    await bot.until((s) => s.coins >= 2, 60_000, 50);
    await page.getByRole('button', { name: 'Tạm dừng' }).click();
    await page.clock.runFor(200);
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 24 * 3600_000 + 59 * 60_000 });
    await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Tiếp tục' }).click();
    for (let k = 0; k < 4; k++) await page.clock.runFor(1000);
    await page.getByRole('button', { name: 'Tạm dừng' }).click();
    await page.clock.runFor(200);
    await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
    await page.clock.runFor(300);
    const coins = (await gameState(page)).coins;
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    await expect(panel.getByText(`Được cộng: ${coins} xu`)).toBeVisible({ timeout: 15_000 });
    expect((await api(page, 'GET', '/api/game')).wallet.balance).toBe(coins);
    await evidence(page, 'TC-067');
  } finally {
    await serverClockReset(page);
  }
});
