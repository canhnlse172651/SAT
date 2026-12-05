import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, evidence, newHv, serverCatchUp, serverClockReset, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.7] TC-111 "Chuyển sang Chế độ đơn giản": lượt 3D kết thúc và được cộng, rồi mở Chế độ đơn giản', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser);
  try {
    await start3d(page);
    // nhặt 9 xu và trả lời đúng 1 câu (bot né, theo xu tới khi đủ 9)
    const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
    await bot.until((s) => !!s.question, 60_000, 50);
    await bot.until((s) => !s.question, 20_000, 50);
    if (bot.last.coins >= 9) bot.o.coins = false;
    if (bot.last.coins < 9) await bot.until((s) => s.coins >= 9, 60_000, 50);
    bot.o.coins = false;
    await bot.step(50);
    const s0 = bot.last;
    console.log('before slow', JSON.stringify({ coins: s0.coins, distance: s0.distance, lives: s0.lives, runMs: bot.runMs }));
    await serverCatchUp(page, bot.runMs + 30_000);
    const dialog = page.getByRole('dialog').filter({ hasText: 'Trò chơi đang chạy chậm trên thiết bị này.' });
    // slow frames (200 ms each); between frames the player keeps away from coins and obstacles so the count stays 9
    for (let k = 0; k < 60 && !(await dialog.isVisible()); k++) {
      await page.clock.fastForward(200);
      const s = await page.locator('[data-game-state]').getAttribute('data-game-state').then((x) => JSON.parse(x ?? '{}'));
      if (s.phase !== 'running') continue;
      const ahead = ((s.next ?? []) as { d: number; coin?: number; obstacles?: { lane: number }[] }[]).filter((r) => r.d > s.distance && r.d - s.distance < 12);
      const busy = (l: number) => ahead.some((r) => r.coin === l || (r.obstacles ?? []).some((o) => o.lane === l));
      if (busy(s.lane)) {
        const free = [-1, 0, 1].filter((l) => !busy(l)).sort((a, b) => Math.abs(a - s.lane) - Math.abs(b - s.lane));
        if (free.length) await page.keyboard.press(free[0]! < s.lane ? 'ArrowLeft' : 'ArrowRight');
      }
      if (k % 5 === 4) await page.waitForTimeout(100);
    }
    await expect(dialog).toBeVisible();
    const starts: string[] = [];
    page.on('request', (r) => {
      if (r.method() === 'POST' && r.url().endsWith('/api/game/runs')) starts.push(r.postDataJSON().mode);
    });
    const result = page.waitForResponse((r) => r.url().endsWith('/result') && r.request().method() === 'POST');
    await dialog.getByRole('button', { name: 'Chuyển sang Chế độ đơn giản' }).click();
    const res = await result;
    const out = await res.json();
    const sent = res.request().postDataJSON();
    console.log('result', res.status(), JSON.stringify(out), JSON.stringify({ coins: sent.coins, answers: sent.answers }));
    expect(res.status()).toBe(200);
    expect(sent.coins).toBe(9);
    expect((sent.answers as unknown[]).length).toBe(1);
    expect(out.credited).toBe(9 + 5);
    expect(starts).toEqual(['simple']);
    await expect(page.getByText('Câu 1/10')).toBeVisible({ timeout: 20_000 });
    const tx = await api(page, 'GET', '/api/game/transactions');
    expect((tx.items ?? tx)[0].amount).toBe(14);
    await evidence(page, 'TC-111');
  } finally {
    await serverClockReset(page);
  }
});
