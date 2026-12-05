import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, gameState, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-6.2] TC-040 "Tiếp tục": đếm 3-2-1 rồi chạy tiếp đúng vị trí, mạng, xu, câu hỏi', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await start3d(page);
  // tiền điều kiện: 2 mạng, có xu, đang có câu hỏi
  const bot = new Bot(page, { seek: true, answer: 'right' });
  await bot.until((s) => s.lives === 2, 60_000, 50);
  bot.o = { dodge: true, coins: true, answer: 'right' };
  await bot.until((s) => !!s.question && s.coins > 0 && bot.runMs - (bot.qSeen?.at ?? 0) > 500, 120_000, 50);
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.clock.runFor(100);
  const p = await gameState(page);
  expect(p.phase).toBe('paused');
  await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Tiếp tục' }).click();
  const cd = page.locator('.run-hud__countdown');
  const seen: string[] = [];
  for (let k = 0; k < 3; k++) {
    await page.clock.runFor(100);
    await page.waitForTimeout(150);
    seen.push((await cd.innerText()).trim());
    expect((await gameState(page)).distance).toBe(p.distance);
    await page.clock.runFor(900);
  }
  expect(seen).toEqual(['3', '2', '1']);
  await page.clock.runFor(100);
  const r = await gameState(page);
  expect(r.phase).toBe('running');
  expect(r.distance).toBeGreaterThanOrEqual(p.distance);
  expect(r.distance - p.distance).toBeLessThanOrEqual(2);
  expect(r.lives).toBe(p.lives);
  expect(r.coins).toBe(p.coins);
  expect(r.question?.i).toBe(p.question.i);
  await evidence(page, 'TC-040');
});
