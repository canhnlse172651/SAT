import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-5.4] TC-034 qua cổng sai: cổng đỏ, −1 mạng, đáp án đúng 3 giây trên biểu ngữ', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  const run = await start3d(page);
  const bot = new Bot(page, { dodge: true, answer: 'wrong' });
  const before = await bot.until((s) => !!s.question, 30_000, 50);
  const w = run.questions[before.question.i].word;
  let last = before;
  const after = await bot.until((s) => (s.question ? ((last = s), false) : true), 20_000, 50);
  expect(after.lives, 'mạng ngay trước cổng → sau cổng').toBe(last.lives - 1);
  await page.waitForTimeout(250);
  await evidence(page, 'TC-034', 'gate');
  const line = page.locator('.run-hud__answer');
  await expect(line).toHaveText(`${w.hanzi} · ${w.pinyin} · ${w.meaning}`);
  await expect(page.locator('.run-hud__flash')).toHaveCount(0);
  bot.o.answer = 'right';
  const t0 = bot.runMs;
  await bot.until(() => bot.runMs - t0 >= 2700, 5000, 50);
  await page.waitForTimeout(250);
  await expect(line).toBeVisible();
  await bot.until(() => bot.runMs - t0 >= 3300, 5000, 50);
  await page.waitForTimeout(250);
  await expect(line).toHaveCount(0);
});
