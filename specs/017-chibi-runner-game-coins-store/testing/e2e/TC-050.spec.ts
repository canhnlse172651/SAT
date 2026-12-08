import { expect, test } from '@playwright/test';
import { Bot, closeOpened, endRun3d, evidence, newHv, serverClockReset, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

// V26-96: lượt 3D nhặt ≥ 1 xu, đúng 2 câu.
test('[017:AC-7.3] TC-050 lượt vượt giới hạn: "Được cộng: 10 xu (đã đạt giới hạn 300 xu hôm nay)"', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1000, earnedToday: 290 });
  await start3d(page);
  const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
  let right = 0;
  for (let i = 0; i < 4 && right < 2; i++) {
    await bot.until((s) => s.question?.i === i, 40_000, 100);
    const l0 = bot.last.lives;
    await bot.until((s) => !s.question, 15_000, 100);
    if (bot.last.lives === l0) right++;
  }
  if (bot.last.coins < 1) await bot.until((s) => s.coins >= 1, 30_000, 100);
  console.log('câu đúng', right, 'xu', bot.last.coins);
  expect(right).toBe(2);
  try {
    await endRun3d(page, bot);
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    await expect(panel.getByText('Được cộng: 10 xu (đã đạt giới hạn 300 xu hôm nay)')).toBeVisible({ timeout: 15_000 });
    await expect(panel.getByText('1.010 xu', { exact: true })).toBeVisible();
    await evidence(page, 'TC-050');
  } finally {
    await serverClockReset(page);
  }
});
