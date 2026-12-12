import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, gameState, newHv, PHONE, start3d } from './helpers';

test.afterAll(closeOpened);

// V26-96 / V26-99: không còn hộp thoại máy chậm hay "still" — chất lượng thích ứng, lượt chạy tiếp như thường.
test('[017:AC-12.12] TC-110 tụt khung hình: lượt vẫn chạy, không tạm dừng / hộp thoại, tỷ lệ điểm ảnh ≤ 1,5', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: PHONE, deviceScaleFactor: 3 });
  await start3d(page);
  // 2. tụt khung: fastForward(200) × 30 (5 khung/giây, 6 giây chạy)
  const d0 = (await gameState(page)).distance;
  for (let k = 0; k < 30; k++) {
    await page.clock.fastForward(200);
    if (k % 5 === 4) await page.waitForTimeout(100);
  }
  await page.waitForTimeout(300);
  const a = await gameState(page);
  console.log('sau tụt khung', JSON.stringify({ phase: a.phase, distance: a.distance, fps: a.fps, next: (a.next ?? []).length }));
  expect(a.phase).toBe('running');
  expect(a.distance).toBeGreaterThan(d0);
  expect((a.next ?? []).some((r: { coin?: number; obstacles?: unknown }) => r.coin !== undefined || r.obstacles)).toBe(true);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(page.getByText('Trò chơi đang chạy chậm trên thiết bị này.')).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: /chậm|Chế độ/ })).toHaveCount(0);
  await expect(page).toHaveURL(/luot-choi/);
  await evidence(page, 'TC-110', 1);
  // 3. runFor(1000) rồi đọc lại
  await page.clock.runFor(1000);
  await page.waitForTimeout(150);
  const b = await gameState(page);
  expect(b.phase).toBe('running');
  expect(b.distance).toBeGreaterThan(a.distance);
  // cổng câu hỏi vẫn xuất hiện
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  const q = await bot.until((s) => !!s.question, 20_000, 100);
  expect(q.question).toBeTruthy();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // 4. tỷ lệ điểm ảnh của canvas
  const ratio = await page.locator('[data-testid="run-stage"] canvas').evaluate((c: HTMLCanvasElement) => c.width / c.clientWidth);
  console.log('tỷ lệ điểm ảnh canvas', ratio);
  expect(ratio).toBeLessThanOrEqual(1.5);
  await evidence(page, 'TC-110', 2);
});
