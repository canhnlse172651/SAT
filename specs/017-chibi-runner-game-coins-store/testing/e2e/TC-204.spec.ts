import { expect, test } from '@playwright/test';
import { closeOpened, evidence, freezeClock, LOBBY, MAP, newHv, openFromList, playButton, quietMap } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-2.1] [017:AC-4.1] TC-204 S26 → "Chạy cùng chibi" → S27 → "Quay lại bản đồ" → tiêu điểm ở công trình; "Vào chơi" 3D đếm 3-2-1', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  await quietMap(page);
  // 1. thanh tab "Giải trí"
  await page.goto('/hv');
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Giải trí' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(async () => JSON.parse((await page.locator('[data-village]').first().getAttribute('data-village')) ?? '{}').scene, { timeout: 40_000 }).toMatch(/^(3d|2d|still)$/);
  // 2. danh sách bàn phím → màn hình đang tải → S27
  await openFromList(page, 'runner');
  await expect(page.getByText('Đang tải Chạy cùng chibi…')).toBeVisible({ timeout: 10_000 });
  await expect(page).toHaveURL(new RegExp(`${LOBBY}$`), { timeout: 30_000 });
  await expect(playButton(page)).toBeVisible({ timeout: 30_000 });
  await evidence(page, 'TC-204', 1);
  // 3. "Quay lại bản đồ" → tiêu điểm ở công trình "Chạy cùng chibi"
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-item') ?? document.activeElement?.textContent ?? ''), { timeout: 15_000 }).toMatch(/runner|Chạy cùng chibi/);
  await evidence(page, 'TC-204', 2);
  // 4. sảnh, "3D", "Vào chơi" → đếm 3-2-1
  await page.goto(LOBBY);
  await expect(playButton(page)).toBeVisible({ timeout: 30_000 });
  await freezeClock(page);
  await page.getByRole('radio', { name: '3D', exact: true }).check();
  await playButton(page).click();
  await expect(page).toHaveURL(/luot-choi/);
  for (let k = 0; k < 200 && !(await page.locator('[data-game-state]').count()); k++) {
    await page.waitForTimeout(100);
    await page.clock.runFor(16);
  }
  const cd = page.locator('.run-hud__countdown');
  const seen: string[] = [];
  for (let k = 0; k < 3; k++) {
    await page.clock.runFor(100);
    await page.waitForTimeout(150);
    seen.push((await cd.innerText()).trim());
    await page.clock.runFor(900);
  }
  expect(seen).toEqual(['3', '2', '1']);
  await evidence(page, 'TC-204', 3);
});
