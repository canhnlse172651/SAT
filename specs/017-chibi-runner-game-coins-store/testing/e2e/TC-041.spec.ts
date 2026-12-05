import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-6.3] TC-041 "Kết thúc lượt" trong bảng "Tạm dừng" giữ xu nhặt và xu thưởng', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
  await bot.until((s) => !!s.question, 30_000, 50);
  await bot.until((s) => !s.question, 20_000, 50);
  // nhặt cho tới 9 xu (nếu chưa đủ), rồi dừng
  if (bot.last.coins < 9) await bot.until((s) => s.coins >= 9 || !!s.question, 60_000, 50);
  const coins = bot.last.coins;
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.clock.runFor(200);
  await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
  await page.clock.runFor(300);
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel).toBeVisible();
  const rows = panel.locator('dl > div');
  await expect(rows.nth(0)).toHaveText(`Xu nhặt được${coins}`);
  await expect(rows.nth(1)).toHaveText('Thưởng câu đúng5 (1 câu)');
  console.log('xu nhặt được', coins);
  await evidence(page, 'TC-041');
});
