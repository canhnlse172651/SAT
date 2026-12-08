import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gameState, loseContext, newHv, restoreContext, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.15][017:AC-12.16] TC-212 đang "Tạm dừng" khi mất / khôi phục ngữ cảnh: vẫn tạm dừng tới khi chọn "Tiếp tục"', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  // 1. "Vào chơi", đếm ngược, "Tạm dừng"
  await start3d(page);
  await page.clock.runFor(2000);
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.clock.runFor(200);
  const d0 = (await gameState(page)).distance;
  // 2. loseContext(), sau 1 giây restoreContext()
  await loseContext(page, '[data-testid="run-stage"]');
  await page.clock.runFor(1000);
  await restoreContext(page);
  await page.waitForTimeout(300);
  // 3. chờ 4 giây
  for (let k = 0; k < 4; k++) {
    await page.clock.runFor(1000);
    await page.waitForTimeout(50);
  }
  await expect(page.getByRole('dialog', { name: 'Tạm dừng' })).toBeVisible();
  const s = await gameState(page);
  expect(s.phase).toBe('paused');
  expect(s.distance).toBe(d0);
  await expect(page.locator('.run-hud__countdown')).toHaveCount(0);
  await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
  await evidence(page, 'TC-212', 1);
  // 4. "Tiếp tục"
  await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Tiếp tục' }).click();
  const cd = page.locator('.run-hud__countdown');
  for (let k = 0; k < 30 && !(await cd.count()); k++) {
    await page.clock.runFor(16);
    await page.waitForTimeout(30);
  }
  const seen: string[] = [];
  for (let k = 0; k < 3; k++) {
    await page.clock.runFor(100);
    await page.waitForTimeout(150);
    seen.push(((await cd.count()) ? await cd.innerText() : '').trim());
    await page.clock.runFor(900);
  }
  expect(seen).toEqual(['3', '2', '1']);
  await page.clock.runFor(300);
  const r = await gameState(page);
  expect(r.phase).toBe('running');
  expect(r.distance).toBeGreaterThanOrEqual(d0);
  expect(r.distance - d0).toBeLessThan(10);
  await evidence(page, 'TC-212', 2);
});
