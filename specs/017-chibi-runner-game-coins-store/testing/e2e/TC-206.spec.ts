import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, evidence, expectScene3dError, gameState, loseContext, MAP, newHv, openLobby, quietMap, start3d, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.10][017:AC-6.7] TC-206 mất ngữ cảnh không khôi phục trên S23: tạm dừng, sau 3 giây màn hình lỗi 3D, lượt bỏ dở', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 100 });
  const best0 = (await api(page, 'GET', '/api/game')).wallet.best ?? null;
  const results: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && /\/api\/game\/runs\/[^/]+\/result$/.test(r.url())) results.push(r.url());
  });
  // 1. "Vào chơi", đếm ngược, chạy vài giây (nhặt ≥ 1 xu)
  await start3d(page);
  const bot = new Bot(page, { dodge: true, coins: true, answer: 'none' });
  await bot.until((s) => s.coins >= 1, 40_000, 100);
  // 2. mất ngữ cảnh, không restoreContext()
  await loseContext(page, '[data-testid="run-stage"]');
  await page.clock.runFor(1000);
  await page.waitForTimeout(200);
  await expect(page.getByRole('dialog', { name: 'Tạm dừng' })).toBeVisible();
  expect((await gameState(page)).phase).toBe('paused');
  await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
  await evidence(page, 'TC-206', '1-1s');
  await page.clock.runFor(2500);
  await page.waitForTimeout(300);
  await expectScene3dError(page, 5000);
  await expect(page.getByText('Câu 1/10')).toHaveCount(0);
  await evidence(page, 'TC-206', '2-3.5s');
  expect(results, 'không gửi kết quả lượt').toEqual([]);
  // 3. S26, "Lịch sử xu", sảnh trò chạy
  await page.clock.resume();
  await quietMap(page);
  await page.goto(MAP);
  await expect(page.getByText('100 xu', { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  const hist = page.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(hist).toBeVisible();
  await page.waitForTimeout(500);
  await expect(hist.locator('li').filter({ hasText: 'Lượt chơi' })).toHaveCount(0);
  await openLobby(page);
  await expect(page.getByText('100 xu', { exact: true })).toBeVisible();
  expect((await api(page, 'GET', '/api/game')).wallet.best ?? null).toBe(best0);
  expect(results).toEqual([]);
});
