import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, gameState, loseContext, newHv, restoreContext, serverCatchUp, serverClockReset, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.15][017:AC-12.16] TC-211 mất ngữ cảnh rồi khôi phục trong 1 giây: lượt tiếp tục với nguyên trạng thái', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 100 });
  const starts: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/api/game/runs')) starts.push(r.url());
  });
  try {
    // 1. chạy tới khi coins ≥ 1
    await start3d(page);
    const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
    await bot.until((s) => s.coins >= 1 && !s.question, 40_000, 100);
    const s0 = await gameState(page);
    const rec = { lives: s0.lives, coins: s0.coins, distance: s0.distance };
    // 2. loseContext()
    await loseContext(page, '[data-testid="run-stage"]');
    await page.clock.runFor(200);
    await page.waitForTimeout(150);
    const p1 = await gameState(page);
    expect(p1.phase).toBe('paused');
    await page.clock.runFor(500);
    expect((await gameState(page)).distance).toBe(p1.distance);
    await expect(page.getByRole('dialog', { name: 'Tạm dừng' })).toBeVisible();
    await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
    await evidence(page, 'TC-211', 1);
    // 3. sau 1 giây restoreContext()
    await page.clock.runFor(300);
    await restoreContext(page);
    await page.waitForTimeout(300);
    // 4. đếm 3-2-1 rồi chạy tiếp từ giá trị đã ghi
    const cd = page.locator('.run-hud__countdown');
    const seen: string[] = [];
    for (let k = 0; k < 3; k++) {
      await page.clock.runFor(100);
      await page.waitForTimeout(150);
      seen.push(((await cd.count()) ? await cd.innerText() : '').trim());
      await page.clock.runFor(900);
    }
    console.log('đếm sau khôi phục', seen, 'ghi', JSON.stringify(rec));
    expect(seen).toEqual(['3', '2', '1']);
    await page.clock.runFor(300);
    const s1 = await gameState(page);
    expect(s1.phase).toBe('running');
    expect(s1.lives).toBe(rec.lives);
    expect(s1.coins).toBeGreaterThanOrEqual(rec.coins);
    expect(s1.distance).toBeGreaterThan(rec.distance);
    expect(s1.distance - rec.distance).toBeLessThan(15);
    await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
    await evidence(page, 'TC-211', 2);
    expect(starts.length, 'cùng lượt (không POST /api/game/runs mới)').toBe(1);
    // chơi tiếp tới hết mạng
    bot.o = { dodge: false, seek: true, answer: 'none' };
    await bot.until((s) => s.lives <= 1, 120_000, 100);
    await serverCatchUp(page, bot.runMs + 40_000);
    await bot.until((s) => s.phase === 'ended', 120_000, 100);
    await page.clock.runFor(500);
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    await expect(panel).toBeVisible();
    const coinRow = (await panel.locator("dl > div").filter({ hasText: "Xu nhặt được" }).first().innerText()).replace(/\s+/g, "");
    const got = Number((coinRow.match(/(\d+)$/) ?? ["", "-1"])[1]);
    expect(got).toBeGreaterThanOrEqual(rec.coins);
    await expect(panel.getByText(/^Được cộng: \d+ xu/)).toBeVisible({ timeout: 15_000 });
    await evidence(page, 'TC-211', 3);
    expect(starts.length).toBe(1);
  } finally {
    await serverClockReset(page);
  }
});
