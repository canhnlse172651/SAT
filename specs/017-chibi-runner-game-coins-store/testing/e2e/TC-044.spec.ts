import { expect, test, type Page } from '@playwright/test';
import { closeOpened, evidence, freezeClock, MAP, newHv, openLobby, play } from './helpers';

test.afterAll(closeOpened);

async function endRun(page: Page) {
  await page.clock.runFor(1500);
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.clock.runFor(200);
  await page.getByRole('dialog', { name: 'Tạm dừng' }).getByRole('button', { name: 'Kết thúc lượt' }).click();
  await page.clock.runFor(300);
  await expect(page.getByRole('dialog', { name: 'Kết thúc lượt' })).toBeVisible();
}
async function waitStage(page: Page) {
  for (let k = 0; k < 200 && !(await page.locator('[data-game-state]').count()); k++) {
    await page.waitForTimeout(100);
    await page.clock.runFor(16);
  }
}

test('[017:AC-6.5] TC-044 "Chơi lại" cùng cấp, "Về Trò chơi" mở S26, "Cửa hàng" mở S24', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await openLobby(page);
  await page.getByLabel('Cấp HSK').selectOption('2');
  await freezeClock(page);
  await play(page, '3D');
  await waitStage(page);
  await endRun(page);
  // 1. "Chơi lại": lượt mới, cùng HSK 2, đếm 3-2-1
  const req = page.waitForRequest((r) => r.url().endsWith('/api/game/runs') && r.method() === 'POST');
  await page.getByRole('button', { name: 'Chơi lại' }).click();
  expect((await req).postDataJSON().level).toBe(2);
  await page.waitForTimeout(500);
  await waitStage(page);
  await page.clock.runFor(100);
  await page.waitForTimeout(300);
  await expect(page.locator('.run-hud__countdown')).toHaveText('3');
  await page.clock.runFor(1000);
  await page.waitForTimeout(200);
  await expect(page.locator('.run-hud__countdown')).toHaveText('2');
  await page.clock.runFor(1000);
  await page.waitForTimeout(200);
  await expect(page.locator('.run-hud__countdown')).toHaveText('1');
  await evidence(page, 'TC-044', 1);
  await page.clock.runFor(1000);
  // 2. "Về Trò chơi" → S26
  await endRun(page);
  await page.getByRole('button', { name: 'Về Trò chơi' }).click();
  await expect(page).toHaveURL(new RegExp(MAP + '$'));
  await evidence(page, 'TC-044', 2);
  // 3. chơi, kết thúc, "Cửa hàng" → S24
  await openLobby(page);
  await play(page, '3D');
  await waitStage(page);
  await page.clock.runFor(3000);
  await endRun(page);
  await page.getByRole('button', { name: 'Cửa hàng' }).click();
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang$/);
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible();
  await evidence(page, 'TC-044', 3);
});
