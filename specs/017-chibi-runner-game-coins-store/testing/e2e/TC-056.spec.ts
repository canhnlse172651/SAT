import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, evidence, MAP, newHv, quietMap, serverCatchUp, serverClockReset, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.7] TC-056 kết quả chờ quá 24 giờ không còn được gửi', async ({ browser }) => {
  test.setTimeout(240_000);
  const { ctx, page, id } = await newHv(browser);
  try {
    await quietMap(page);
    await start3d(page);
    const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
    await bot.until((s) => s.coins >= 3, 60_000, 50);
    await serverCatchUp(page, bot.runMs + 10_000);
    await ctx.setOffline(true);
    await page.getByRole('button', { name: 'Tạm dừng' }).click();
    await page.clock.runFor(200);
    await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
    await page.clock.runFor(300);
    await expect(page.getByText('Chưa lưu được kết quả. Đang thử lại…')).toBeVisible({ timeout: 15_000 });
    expect(await page.evaluate((k) => localStorage.getItem(k), `sat.game.outbox.${id}`)).toContain('"coins"');
    const w0 = (await api(page, 'GET', '/api/game').catch(() => null))?.wallet;
    // đồng hồ thiết bị +24 giờ 1 phút
    const fake = await page.evaluate(() => Date.now());
    await page.clock.setSystemTime(new Date(fake + 24 * 3600_000 + 60_000));
    const posts: string[] = [];
    page.on('request', (r) => {
      if (r.method() === 'POST' && /\/api\/game\/runs\/[^/]+\/result$/.test(r.url())) posts.push(r.url());
    });
    await ctx.setOffline(false);
    await page.goto(MAP);
    await page.clock.runFor(16_000);
    await page.waitForTimeout(3000);
    await evidence(page, 'TC-056');
    expect(posts).toEqual([]);
    const w1 = (await api(page, 'GET', '/api/game')).wallet;
    if (w0) expect(w1).toEqual(w0);
    expect(w1.balance).toBe(0);
  } finally {
    await serverClockReset(page);
  }
});
