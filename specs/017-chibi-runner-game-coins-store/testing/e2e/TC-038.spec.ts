import { expect, test } from '@playwright/test';
import { Bot, closeOpened, evidence, gameState, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-6.1] TC-038 "Tạm dừng", Esc, P dừng ngay lượt và mở bảng "Tạm dừng"', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const bot = new Bot(page, { dodge: true, answer: 'right' });
  const ways: [string, () => Promise<void>][] = [
    ['Tạm dừng', () => page.getByRole('button', { name: 'Tạm dừng' }).click()],
    ['Esc', () => page.keyboard.press('Escape')],
    ['P', () => page.keyboard.press('p')],
  ];
  let n = 0;
  for (const [name, act] of ways) {
    await bot.until(() => true, 2000, 500);
    await act();
    await page.clock.runFor(100);
    const d = (await gameState(page)).distance;
    await page.clock.runFor(5000);
    const s = await gameState(page);
    expect(s.phase, name).toBe('paused');
    expect(s.distance, `${name}: quãng đường không đổi`).toBe(d);
    const panel = page.getByRole('dialog', { name: 'Tạm dừng' });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('button', { name: 'Tiếp tục' })).toBeVisible();
    await expect(panel.getByRole('button', { name: 'Kết thúc lượt' })).toBeVisible();
    await expect(panel.getByRole('switch', { name: 'Âm thanh' }).or(panel.getByRole('checkbox', { name: 'Âm thanh' }))).toBeVisible();
    await evidence(page, 'TC-038', ++n);
    await panel.getByRole('button', { name: 'Tiếp tục' }).click();
    for (let k = 0; k < 3; k++) await page.clock.runFor(1000);
    await page.clock.runFor(200);
    expect((await gameState(page)).phase).toBe('running');
  }
});
