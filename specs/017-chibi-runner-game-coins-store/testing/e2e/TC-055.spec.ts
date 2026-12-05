/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, evidence, gameState, MAP, newHv, openLobby, quietMap, serverCatchUp, serverClockReset, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.7] TC-055 mất mạng khi kết thúc: giữ trên thiết bị, gửi lại khi có mạng, cộng đúng một lần', async ({ browser }) => {
  test.setTimeout(300_000);
  const { ctx, page, id } = await newHv(browser);
  try {
    await wallet(page, { balance: 0 });
    await quietMap(page);
    await start3d(page);
    const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
    for (let k = 0; k < 2; k++) {
      await bot.until((s) => !!s.question, 60_000, 50);
      await bot.until((s) => !s.question, 20_000, 50);
    }
    await serverCatchUp(page, bot.runMs + 10_000);
    // 1. mất mạng ngay trước khi kết thúc
    await ctx.setOffline(true);
    await page.getByRole('button', { name: 'Tạm dừng' }).click();
    await page.clock.runFor(200);
    await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
    await page.clock.runFor(300);
    const coins = (await gameState(page)).coins;
    const credited = coins + 10;
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    await expect(panel.getByText('Chưa lưu được kết quả. Đang thử lại…')).toBeVisible({ timeout: 15_000 });
    await expect(panel.getByRole('button', { name: 'Thử lại' })).toBeVisible();
    await evidence(page, 'TC-055', 1);
    // 3. tải lại (vẫn mất mạng → trang không tải được); kết quả vẫn trên thiết bị
    const key = `sat.game.outbox.${id}`;
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toContain('"coins"');
    await page.clock.resume();
    await ctx.setOffline(false);
    await openLobby(page);
    // 4. có mạng lại: gửi trong ≤ 30 giây, tải lại S26
    await expect.poll(async () => (await api(page, 'GET', '/api/game')).wallet.balance, { timeout: 30_000 }).toBe(credited);
    await page.goto(MAP);
    await expect(page.getByText(`${credited} xu`, { exact: true }).first()).toBeVisible({ timeout: 20_000 });
    const tx = await api(page, 'GET', '/api/game/transactions');
    expect((tx.items ?? tx).length).toBe(1);
    await page.reload();
    await page.waitForTimeout(3000);
    expect((await api(page, 'GET', '/api/game')).wallet.balance).toBe(credited);
    expect(((await api(page, 'GET', '/api/game/transactions')).items ?? []).length).toBe(1);
    await evidence(page, 'TC-055', 2);
  } finally {
    await serverClockReset(page);
  }
});
