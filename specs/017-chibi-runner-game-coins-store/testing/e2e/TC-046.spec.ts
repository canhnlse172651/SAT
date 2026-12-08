import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, evidence, MAP, newHv, openLobby, quietMap, S23, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-6.7] TC-046 đóng thẻ giữa lượt: lượt bỏ dở, không cộng xu, không đổi kỷ lục', async ({ browser }) => {
  test.setTimeout(240_000);
  const { ctx, page } = await newHv(browser);
  await wallet(page, { balance: 100, best: 500 });
  const tx0 = await api(page, 'GET', '/api/game/transactions');
  await start3d(page);
  const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
  await bot.until((s) => s.coins >= 2, 60_000, 50);
  await page.close();
  // 2. thẻ mới: đường dẫn lượt chơi → S26
  const p2 = await ctx.newPage();
  // page.clock belongs to the browser context: let the new tab run in real time
  await p2.clock.resume();
  await quietMap(p2);
  await p2.goto(S23);
  await expect(p2).toHaveURL(new RegExp(MAP + '$'), { timeout: 20_000 });
  await evidence(p2, 'TC-046', 1);
  // 3. sảnh chờ + "Lịch sử xu"
  await openLobby(p2);
  await expect(p2.getByText('100 xu', { exact: true })).toBeVisible();
  await expect(p2.getByText('Kỷ lục: 500 m')).toBeVisible();
  await p2.goto(MAP);
  await p2.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  const sheet = p2.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(sheet).toBeVisible();
  await p2.waitForTimeout(1000);
  await evidence(p2, 'TC-046', 2);
  const tx1 = await api(p2, 'GET', '/api/game/transactions');
  expect(JSON.stringify(tx1)).toBe(JSON.stringify(tx0));
});
