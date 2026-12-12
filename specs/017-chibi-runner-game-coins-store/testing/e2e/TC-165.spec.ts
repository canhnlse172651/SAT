import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, endRun3d, evidence, MAP, newHv, quietMap, serverClockReset, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.1] TC-165 lượt 3D: tải lại trang và mở S26 hai lần, xu chỉ cộng một lần', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  try {
    await wallet(page, { balance: 500 });
    await start3d(page);
    const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
    await bot.until((s) => s.coins >= 5, 60_000, 50);
    await endRun3d(page, bot);
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    await expect(panel.getByText(/^Được cộng: \d+ xu/)).toBeVisible({ timeout: 15_000 });
    const credited = Number((await panel.getByText(/^Được cộng: \d+ xu/).innerText()).match(/\d+/)![0]);
    await page.clock.resume();
    await page.reload();
    await quietMap(page);
    for (let k = 0; k < 2; k++) {
      await page.goto(MAP);
      await page.waitForTimeout(3000);
    }
    await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
    const sheet = page.getByRole('dialog', { name: 'Lịch sử xu' });
    await expect(sheet.locator('li')).toHaveCount(1);
    await expect(sheet.locator('li').first()).toContainText(`+${credited} xu`);
    expect((await api(page, 'GET', '/api/game')).wallet.balance).toBe(500 + credited);
    await evidence(page, 'TC-165');
  } finally {
    await serverClockReset(page);
  }
});
