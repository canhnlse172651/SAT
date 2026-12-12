import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, gameState, newHv, S23, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-6.1] TC-039 quay lại trình duyệt / cửa sổ bị ẩn: dừng ngay, bảng "Tạm dừng", lượt không bị bỏ', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  await bot.until(() => bot.runMs > 2000, 10_000, 100);
  // 1. quay lại
  await page.goBack().catch(() => undefined);
  await page.waitForTimeout(500);
  await page.clock.runFor(100);
  const d1 = (await gameState(page)).distance;
  await page.clock.runFor(5000);
  expect(page.url()).toContain(S23);
  let s = await gameState(page);
  expect(s.phase).toBe('paused');
  expect(s.distance).toBe(d1);
  const panel = page.getByRole('dialog', { name: 'Tạm dừng' });
  await expect(panel).toBeVisible();
  await evidence(page, 'TC-039', 1);
  // 2. tiếp tục
  await panel.getByRole('button', { name: 'Tiếp tục' }).click();
  for (let k = 0; k < 3; k++) await page.clock.runFor(1000);
  await bot.until(() => true, 1000, 500);
  expect((await gameState(page)).phase).toBe('running');
  // 3. cửa sổ bị ẩn
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.runFor(100);
  const d2 = (await gameState(page)).distance;
  await page.clock.runFor(5000);
  s = await gameState(page);
  expect(s.phase).toBe('paused');
  expect(s.distance).toBe(d2);
  await expect(panel).toBeVisible();
  await evidence(page, 'TC-039', 2);
});
