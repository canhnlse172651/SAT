import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, newHv, serverCatchUp, serverClockReset, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-5.4] TC-164 còn 1 mạng, qua cổng sai: cổng đỏ, mạng 0, bảng "Kết thúc lượt"', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser);
  try {
    await start3d(page);
    // lao vào chướng ngại (cổng câu hỏi thì vẫn chọn đúng) tới khi còn 1 mạng
    const bot = new Bot(page, { seek: true, answer: 'right' });
    await bot.until((s) => s.lives <= 1 || s.phase === 'ended', 120_000, 100);
    console.log('after seek', JSON.stringify({ lives: bot.last.lives, runMs: bot.runMs }));
    expect(bot.last.lives).toBe(1);
    // né chướng ngại, chạy qua cổng sai của câu hỏi kế tiếp
    bot.o = { dodge: true, answer: 'wrong' };
    let prev = bot.last;
    let atDeath: { prevQuestion: unknown; lane: number; correct: number | null } | null = null;
    for (let k = 0; k < 1200 && !atDeath; k++) {
      const s = await bot.step(50);
      if (s.lives === 0 || s.phase === 'ended') atDeath = { prevQuestion: prev.question, lane: prev.lane, correct: prev.question?.correct ?? null };
      else prev = s;
    }
    console.log('death', JSON.stringify(atDeath), JSON.stringify(bot.last));
    // cổng đỏ: ảnh ngay lúc mất mạng (đồng hồ trang đang dừng; tối đa 5 giây)
    await Promise.race([evidence(page, 'TC-164', 'gate'), new Promise((r) => setTimeout(r, 5000))]);
    expect(atDeath?.prevQuestion, 'mất mạng cuối ở cổng câu hỏi').toBeTruthy();
    expect(atDeath!.lane + 1).not.toBe(atDeath!.correct); // cổng sai
    expect(bot.last.lives).toBe(0);
    await serverCatchUp(page, bot.runMs + 10_000);
    await page.clock.resume();
    await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' })).toBeVisible({ timeout: 15_000 });
    await evidence(page, 'TC-164');
  } finally {
    await serverClockReset(page);
  }
});
