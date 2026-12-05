import { expect, test } from '@playwright/test';
import { Bot, closeOpened, endRun3d, gameState, evidence, newHv, serverClockReset, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

const fmt = (n: number) => n.toLocaleString('de-DE');

test('[017:AC-6.4] TC-042 bảng "Kết thúc lượt": quãng đường, xu, thưởng, câu đúng, được cộng, số dư, "Kỷ lục mới!"', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250, earnedToday: 0, best: 860 });
  await start3d(page);
  // > 860 m cần ~98 giây chạy = 4 câu (10, 35, 60, 85 giây): đúng, sai, đúng, đúng (tiền điều kiện 3 câu / 905 m không đạt được)
  const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
  for (const a of ['right', 'wrong', 'right', 'right'] as const) {
    bot.o.answer = a;
    const q = await bot.until((s) => !!s.question, 60_000, 50);
    let last = q;
    const r = await bot.until((s) => (s.question && s.phase !== 'ended' ? ((last = s), false) : true), 20_000, 50);
    console.log(a, 'q', q.question.i, 'correct', q.question.correct, 'lane before gate', last.lane, 'lives', last.lives, '→', r.lives);
  }
  bot.o.answer = 'right';
  await bot.until((s) => s.distance > 880 || !!s.question, 120_000, 50);
  expect(bot.last.question, 'kết thúc trước câu thứ năm').toBeNull();
  await endRun3d(page, bot);
  const { coins, distance } = await gameState(page);
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel.getByText(`${distance} m`, { exact: true })).toBeVisible();
  const rows = panel.locator('dl > div');
  await expect(rows.nth(0)).toHaveText(`Xu nhặt được${coins}`);
  await expect(rows.nth(1)).toHaveText('Thưởng câu đúng15 (3 câu)');
  await expect(rows.nth(2)).toHaveText('Câu đúng3/4');
  const credited = coins + 15;
  await expect(panel.getByText(`Được cộng: ${credited} xu`)).toBeVisible({ timeout: 15_000 });
  await expect(panel.getByText(`${fmt(1250 + credited)} xu`, { exact: true })).toBeVisible();
  await expect(panel.getByText('Kỷ lục mới!')).toBeVisible();
  for (const b of ['Chơi lại', 'Về Trò chơi', 'Cửa hàng']) await expect(panel.getByRole('button', { name: b })).toBeVisible();
  await evidence(page, 'TC-042');
  await serverClockReset(page);
});
