/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { Bot, closeOpened, endRun3d, evidence, gameState, MAP, newHv, openLobby, quietMap, serverClockReset, start3d } from './helpers';

test.afterAll(closeOpened);

/** Plays until ≥ 1 coin and ≥ 1 right answer, then "Tạm dừng" > "Kết thúc lượt"; returns { a, k } read from the run. */
async function playOne(page: Page) {
  const bot = new Bot(page, { dodge: true, coins: true, answer: 'right' });
  let k = 0;
  await bot.until((s) => !!s.question, 40_000, 100);
  const l0 = bot.last.lives;
  await bot.until((s) => !s.question, 15_000, 100);
  if (bot.last.lives === l0) k = 1;
  if (bot.last.coins < 1) await bot.until((s) => s.coins >= 1, 30_000, 100);
  await endRun3d(page, bot);
  const a = (await gameState(page)).coins;
  return { a, k };
}

// V26-96: hai lượt 3D (không còn lượt đơn giản).
test('[017:AC-7.1] TC-048 hai lượt 3D cộng xu đúng một lần mỗi lượt', async ({ browser }) => {
  test.setTimeout(400_000);
  const { page } = await newHv(browser);
  await start3d(page);
  const panel = page.getByRole('dialog', { name: 'Kết thúc lượt' });
  const r1 = await playOne(page);
  expect(r1.k, 'câu đúng lượt 1').toBeGreaterThanOrEqual(1);
  await expect(panel.getByText(`Được cộng: ${r1.a + 5 * r1.k} xu`)).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-048', 1);
  await serverClockReset(page);
  // 2. "Chơi lại"
  await panel.getByRole('button', { name: 'Chơi lại' }).click();
  // the new run's scene loads (real time; since the S23 shader warm-up the state element is re-created) while the page
  // clock stands still: read the state only when it is attached, never wait on it (QA 2026-12-09: a waiting read hung)
  const phase = async () =>
    (await page.locator('[data-game-state]').count()) ? (await gameState(page).catch(() => null))?.phase : undefined;
  for (let k = 0; k < 200 && (await phase()) !== 'countdown'; k++) {
    await page.waitForTimeout(100);
    await page.clock.runFor(16);
  }
  for (let k = 0; k < 3; k++) await page.clock.runFor(1000);
  const r2 = await playOne(page);
  expect(r2.k, 'câu đúng lượt 2').toBeGreaterThanOrEqual(1);
  await expect(panel.getByText(`Được cộng: ${r2.a + 5 * r2.k} xu`)).toBeVisible({ timeout: 15_000 });
  await evidence(page, 'TC-048', 2);
  await serverClockReset(page);
  await page.clock.resume();
  const total = r1.a + 5 * r1.k + r2.a + 5 * r2.k;
  console.log('lượt 1', JSON.stringify(r1), 'lượt 2', JSON.stringify(r2), 'tổng', total);
  // 3. "Về Trò chơi", S26 và sảnh chờ, "Lịch sử xu"
  await panel.getByRole('button', { name: 'Về Trò chơi' }).click();
  await page.waitForTimeout(1000);
  await quietMap(page);
  await page.goto(MAP);
  await expect(page.getByText(`${total.toLocaleString('vi-VN')} xu`, { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  const hist = page.getByRole('dialog', { name: 'Lịch sử xu' });
  await expect(hist).toBeVisible();
  await expect(hist.getByRole('listitem').filter({ hasText: 'Lượt chơi' })).toHaveCount(2);
  await evidence(page, 'TC-048', 3);
  await openLobby(page);
  await expect(page.getByText(`${total.toLocaleString('vi-VN')} xu`, { exact: true })).toBeVisible();
});
