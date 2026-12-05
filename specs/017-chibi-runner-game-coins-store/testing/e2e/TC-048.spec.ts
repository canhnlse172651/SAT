import { expect, test } from '@playwright/test';
import {
  api, Bot, closeOpened, endRun3d, evidence, gameState, MAP, newHv, openLobby, play, quietMap, serverClockReset,
  simplePlay, start3d, voc30Words,
} from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.1] TC-048 lượt 3D và lượt đơn giản cộng xu đúng một lần', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser);
  await start3d(page);
  // 1. lượt 3D: 2 câu đúng, nhặt 14 xu (dừng chạy theo xu khi đủ 14)
  const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
  for (let k = 0; k < 2; k++) {
    await bot.until((s) => !!s.question, 60_000, 50);
    await bot.until((s) => !s.question, 20_000, 50);
    if (bot.last.coins >= 14) bot.o.coins = false;
  }
  if (bot.last.coins < 14) await bot.until((s) => s.coins >= 14 || !!s.question, 60_000, 50);
  await endRun3d(page, bot);
  const coins = (await gameState(page)).coins;
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel.getByText(`Được cộng: ${coins + 10} xu`)).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-048', 1);
  await serverClockReset(page);
  await page.clock.resume();
  // 2. Chế độ đơn giản 7/10
  await openLobby(page);
  await play(page, 'Chế độ đơn giản');
  await simplePlay(page, voc30Words(), 7);
  await expect(page.getByText('Được cộng: 35 xu')).toBeVisible({ timeout: 15_000 });
  const total = coins + 10 + 35;
  await evidence(page, 'TC-048', 2);
  await quietMap(page);
  await page.goto(MAP);
  await expect(page.getByText(`${total} xu`, { exact: true }).first()).toBeVisible({ timeout: 20_000 });
  await openLobby(page);
  await expect(page.getByText(`${total} xu`, { exact: true })).toBeVisible();
  const tx = await api(page, 'GET', '/api/game/transactions');
  const items = tx.items ?? tx;
  expect(items.length).toBe(2);
  console.log('xu nhặt', coins, 'tổng', total);
});
