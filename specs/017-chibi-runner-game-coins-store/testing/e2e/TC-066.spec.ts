import { expect, test } from '@playwright/test';
import { api, Bot, closeOpened, evidence, MAP, newHv, quietMap, serverClockReset, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.11] TC-066 lượt kết thúc sau 25 giờ 1 phút: không ghi nhận, không cộng', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  try {
    await quietMap(page);
    const w0 = (await api(page, 'GET', '/api/game')).wallet;
    const tx0 = await api(page, 'GET', '/api/game/transactions');
    await start3d(page);
    const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
    await bot.until((s) => s.coins >= 2, 60_000, 50);
    // 1. tạm dừng (ẩn cửa sổ), máy chủ +25 giờ 1 phút
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.clock.runFor(200);
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 90_060_000 });
    // 2. tiếp tục, kết thúc lượt
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    });
    await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Tiếp tục' }).click();
    for (let k = 0; k < 4; k++) await page.clock.runFor(1000);
    await page.getByRole('button', { name: 'Tạm dừng' }).click();
    await page.clock.runFor(200);
    await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
    await page.clock.runFor(300);
    const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
    await expect(panel.getByText('Không ghi nhận được kết quả lượt chơi này.')).toBeVisible({ timeout: 15_000 });
    await evidence(page, 'TC-066', 1);
    expect((await api(page, 'GET', '/api/game')).wallet).toEqual(w0);
    // 3. S26 "Lịch sử xu"
    await page.clock.resume();
    await quietMap(page); // ngày mới của máy chủ: hộp nhiệm vụ của ngày mới đã xem
    await page.goto(MAP);
    await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
    await expect(page.getByRole('dialog', { name: 'Lịch sử xu' })).toBeVisible();
    await expect(page.getByText('Chưa có giao dịch nào. Chơi một lượt để nhận xu đầu tiên.')).toBeVisible();
    expect(await api(page, 'GET', '/api/game/transactions')).toEqual(tx0);
    await evidence(page, 'TC-066', 2);
  } finally {
    await serverClockReset(page);
  }
});
