import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, freezeClock, evidence, gameState, newHv, openLobby, play, PHONE, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-4.1] TC-023 "Vào chơi" 3D: S23 toàn cửa sổ, nhân vật đã lưu, đếm 3-2-1 rồi tự chạy', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await wallet(page, { owned: ['top:hoodie'] });
  await api(page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.male, hair: 'spiky', hairColor: 'black', top: 'hoodie' });
  await openLobby(page);
  await freezeClock(page);
  await play(page, '3D');
  await page.locator('[data-testid="run-stage"]').waitFor({ state: 'attached' });
  for (let k = 0; k < 200 && !(await page.locator('[data-game-state]').count()); k++) {
    await page.waitForTimeout(100);
    await page.clock.runFor(16);
  }
  // toàn cửa sổ: không thanh tab / thanh bên
  await expect(page.getByRole('navigation')).toHaveCount(0);
  const cd = page.locator('.run-hud__countdown');
  const seen: string[] = [];
  for (let k = 0; k < 3; k++) {
    await page.clock.runFor(100);
    await page.waitForTimeout(150);
    seen.push((await cd.innerText()).trim());
    if (k === 0) await evidence(page, 'TC-023', 1);
    await page.clock.runFor(900);
  }
  expect(seen).toEqual(['3', '2', '1']);
  await page.clock.runFor(200);
  const a = await gameState(page);
  await page.clock.runFor(2000);
  await page.waitForTimeout(200);
  const b = await gameState(page);
  expect(b.phase).toBe('running');
  expect(b.distance).toBeGreaterThan(a.distance);
  await evidence(page, 'TC-023', 2);
});
