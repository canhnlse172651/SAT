import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-4.7] TC-030 hết mạng: dừng chạy, bảng "Kết thúc lượt"', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { seek: true, answer: 'wrong' });
  const s = await bot.until((x) => x.phase === 'ended', 120_000, 100);
  expect(s.lives).toBe(0);
  const d = s.distance;
  await page.clock.runFor(2000);
  await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' })).toBeVisible();
  const raw = await page.locator('[data-game-state]').getAttribute('data-game-state');
  expect(JSON.parse(raw!).distance).toBe(d);
  await evidence(page, 'TC-030');
});
