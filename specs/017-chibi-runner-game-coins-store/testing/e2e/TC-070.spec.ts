import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, endRun3d, evidence, newHv, serverClockReset, start3d } from './helpers';

test.afterAll(closeOpened);

const RESULT = /\/api\/game\/runs\/([^/]+)\/result$/;

test('[017:AC-7.7] TC-070 401 / 403 giữ kết quả; sau khi gỡ, gửi lại và cộng đúng một lần', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page, id } = await newHv(browser);
  const key = `sat.game.outbox.${id}`;
  let n = 0;
  await page.route(RESULT, (route) => {
    n++;
    if (n === 1) return route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: { code: 'UNAUTHENTICATED', message: 'x', requestId: 'qa' } }) });
    if (n === 2) return route.fulfill({ status: 403, contentType: 'application/json', body: JSON.stringify({ error: { code: 'FORBIDDEN', message: 'x', requestId: 'qa' } }) });
    return route.continue();
  });
  // V26-96: lượt 3D nhặt ≥ 1 xu, "Tạm dừng" > "Kết thúc lượt" (đồng hồ máy chủ dời trước)
  const run = await start3d(page);
  const runId = run.runId as string;
  const bot = new Bot(page, { dodge: true, coins: true, answer: 'none' });
  await bot.until((s) => s.coins >= 1, 40_000, 100);
  const coins = bot.last.coins as number;
  await endRun3d(page, bot);
  await page.clock.runFor(500);
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  await expect(panel.getByText('Chưa lưu được kết quả. Đang thử lại…')).toBeVisible({ timeout: 15_000 });
  expect(await page.evaluate((k) => localStorage.getItem(k) ?? '', key)).toContain(runId); // sau 401
  await panel.getByRole('button', { name: 'Thử lại' }).click();
  await expect(panel.getByText('Chưa lưu được kết quả. Đang thử lại…')).toBeVisible({ timeout: 15_000 });
  expect(n).toBe(2);
  expect(await page.evaluate((k) => localStorage.getItem(k) ?? '', key)).toContain(runId); // sau 403
  await evidence(page, 'TC-070', 1);
  // 3. gỡ chặn: gửi lại, cộng đúng một lần
  await page.unroute(RESULT);
  await panel.getByRole('button', { name: 'Thử lại' }).click();
  await expect(panel.getByText(`Được cộng: ${coins} xu`)).toBeVisible({ timeout: 15_000 });
  await page.clock.resume();
  await page.waitForTimeout(17_000);
  await serverClockReset(page);
  expect((await api(page, 'GET', '/api/game')).wallet.balance).toBe(coins);
  expect(((await api(page, 'GET', '/api/game/transactions')).items ?? []).length).toBe(1);
  expect(await page.evaluate((k) => localStorage.getItem(k) ?? '', key)).not.toContain(runId);
  await evidence(page, 'TC-070', 2);
});
