import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gameState, newHv, start3d } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.7] TC-110 thiết bị chậm: tạm dừng, hai nút; "Tiếp tục chơi" đếm 3-2-1; không hỏi lại trong lượt', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const dialog = page.getByRole('dialog').filter({ hasText: 'Trò chơi đang chạy chậm trên thiết bị này.' });
  for (let k = 0; k < 60 && !(await dialog.isVisible()); k++) {
    await page.clock.fastForward(200);
    if (k % 5 === 4) await page.waitForTimeout(100);
  }
  await expect(dialog).toBeVisible();
  await page.clock.runFor(200);
  expect((await gameState(page)).phase).toBe('paused');
  await expect(dialog.getByRole('button', { name: 'Tiếp tục chơi' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Chuyển sang Chế độ đơn giản' })).toBeVisible();
  await evidence(page, 'TC-110', 1);
  await dialog.getByRole('button', { name: 'Tiếp tục chơi' }).click();
  const cd = page.locator('.run-hud__countdown');
  const seen: string[] = [];
  for (let k = 0; k < 3; k++) {
    await page.clock.runFor(100);
    await page.waitForTimeout(150);
    seen.push((await cd.innerText()).trim());
    await page.clock.runFor(900);
  }
  expect(seen).toEqual(['3', '2', '1']);
  await page.clock.runFor(300);
  expect((await gameState(page)).phase).toBe('running');
  // 4. tụt khung hình lần nữa: không hỏi lại
  for (let k = 0; k < 60; k++) {
    await page.clock.fastForward(200);
    if (k % 5 === 4) await page.waitForTimeout(100);
    if (['ended'].includes((await gameState(page))?.phase)) break;
  }
  await expect(dialog).toHaveCount(0);
  await evidence(page, 'TC-110', 2);
});
