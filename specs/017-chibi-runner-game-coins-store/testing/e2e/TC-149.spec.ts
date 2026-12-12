import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, endRun3d, evidence, MAP, newHv, quietMap, serverCatchUp, serverClockReset, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:NFR-4] TC-149 kết quả giữ trong hộp thư đi khi mất mạng 60 phút: cộng đúng một lần ≤ 30 s sau khi có mạng', async ({ browser }) => {
  test.setTimeout(240_000);
  const { ctx, page } = await newHv(browser);
  try {
    // V26-96: lượt 3D hợp lệ nhặt ≥ 1 xu; 1. kết thúc khi mất mạng
    await start3d(page);
    const bot = new Bot(page, { dodge: true, coins: true, answer: 'none' });
    await bot.until((s) => s.coins >= 1, 40_000, 100);
    await serverCatchUp(page, bot.runMs + 10_000);
    await ctx.setOffline(true);
    await endRun3d(page);
    const coins = bot.last.coins as number;
    await expect(page.getByText('Chưa lưu được kết quả. Đang thử lại…')).toBeVisible({ timeout: 20_000 });
    await evidence(page, 'TC-149', 1);
    const box = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('sat.game.outbox.')).map((k) => localStorage.getItem(k)));
    expect(box.join('')).toContain('submissionId');
    await page.close();
    // 60 phút trôi qua (đồng hồ máy chủ), rồi mở lại trong cùng trình duyệt, có mạng
    await ctx.setOffline(false);
    const p2 = await ctx.newPage();
    await serverCatchUp(p2, 60 * 60_000);
    await quietMap(p2);
    const t0 = Date.now();
    await p2.goto(MAP);
    await expect.poll(async () => (await api(p2, 'GET', '/api/game')).wallet.balance, { timeout: 30_000, intervals: [500] }).toBe(coins);
    const took = Date.now() - t0;
    console.log('credited after', took, 'ms');
    expect(took).toBeLessThanOrEqual(30_000);
    // 2. mở lại nhiều lần: không cộng thêm
    for (let k = 0; k < 3; k++) {
      const p3 = await ctx.newPage();
      await p3.goto(MAP);
      await p3.waitForTimeout(3000);
      await p3.close();
    }
    expect((await api(p2, 'GET', '/api/game')).wallet.balance).toBe(coins);
    expect(((await api(p2, 'GET', '/api/game/transactions')).items as unknown[]).length).toBe(1);
    await evidence(p2, 'TC-149', 2);
  } finally {
    await serverClockReset(page.isClosed() ? (ctx.pages()[0] ?? (await ctx.newPage())) : page);
  }
});
