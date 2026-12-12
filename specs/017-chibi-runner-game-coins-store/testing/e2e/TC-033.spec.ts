import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-5.3] TC-033 qua cổng đúng: cổng xanh "Đúng! +5 xu", +5 xu thưởng, +1 câu đúng, mạng giữ', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  const before = await bot.until((s) => !!s.question, 30_000, 50);
  let last = before;
  const after = await bot.until((s) => (s.question ? ((last = s), false) : true), 20_000, 50);
  await page.waitForTimeout(250);
  await expect(page.locator('.run-hud__flash')).toHaveText('Đúng! +5 xu');
  await evidence(page, 'TC-033', 'flash');
  expect(after.lives).toBe(last.lives);
  // câu đúng +1 và 5 xu thưởng: đọc trên bảng kết thúc
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.clock.runFor(200);
  await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
  await page.clock.runFor(500);
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel).toBeVisible();
  await expect(panel.locator('dd').nth(1)).toHaveText('5 (1 câu)');
  await expect(panel.locator('dd').nth(2)).toHaveText('1/1');
  await evidence(page, 'TC-033', 'result');
});
