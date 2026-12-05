import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, MAP, newHv, openLobby, play, quietMap, serverCatchUp, serverClockReset, simpleOne, voc30Words } from './helpers';

test.afterAll(closeOpened);

test('[017:NFR-4] TC-149 kết quả giữ trong hộp thư đi khi mất mạng 60 phút: cộng đúng một lần ≤ 30 s sau khi có mạng', async ({ browser }) => {
  test.setTimeout(240_000);
  const vocab = voc30Words();
  const { ctx, page } = await newHv(browser);
  try {
    await openLobby(page);
    await play(page, 'Chế độ đơn giản');
    for (let i = 0; i < 9; i++) await simpleOne(page, vocab, i < 2);
    await simpleOne(page, vocab, false, false);
    // 1. kết thúc khi mất mạng
    await ctx.setOffline(true);
    await page.getByRole('button', { name: 'Xem kết quả' }).click();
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
    await expect.poll(async () => (await api(p2, 'GET', '/api/game')).wallet.balance, { timeout: 30_000, intervals: [500] }).toBe(10);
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
    expect((await api(p2, 'GET', '/api/game')).wallet.balance).toBe(10);
    expect(((await api(p2, 'GET', '/api/game/transactions')).items as unknown[]).length).toBe(1);
    await evidence(p2, 'TC-149', 2);
  } finally {
    await serverClockReset(page.isClosed() ? (ctx.pages()[0] ?? (await ctx.newPage())) : page);
  }
});
