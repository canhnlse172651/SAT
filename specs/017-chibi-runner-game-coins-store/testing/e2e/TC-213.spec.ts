import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gameState, newHv, openLobby, playButton } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.17] TC-213 phần 3D của S23 lỗi 2 lần rồi tải được: thử lại sau 0,5 và 1,5 giây, lượt chạy bình thường', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  const reqs: number[] = [];
  await page.route('**/runner-scene*.js', (r) => {
    reqs.push(Date.now());
    return reqs.length <= 2 ? r.abort() : r.continue();
  });
  let loads = 0;
  page.on('load', () => loads++);
  await openLobby(page);
  const loads0 = loads;
  await playButton(page).click();
  await expect(page).toHaveURL(/luot-choi/);
  await expect(page.locator('[data-game-state]')).toBeAttached({ timeout: 30_000 });
  const seen = new Set<string>();
  const cd = page.locator('.run-hud__countdown');
  for (let k = 0; k < 60; k++) {
    if (await cd.count()) seen.add((await cd.innerText().catch(() => '')).trim());
    if ((await gameState(page))?.phase === 'running') break;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(1500);
  const s = await gameState(page);
  console.log('yêu cầu runner-scene', reqs.map((t) => t - reqs[0]!).join(','), 'đếm', [...seen].join(','), 'phase', s.phase);
  expect(reqs.length).toBe(3);
  expect(reqs[1]! - reqs[0]!).toBeGreaterThanOrEqual(400);
  expect(reqs[1]! - reqs[0]!).toBeLessThan(1200);
  expect(reqs[2]! - reqs[1]!).toBeGreaterThanOrEqual(1300);
  expect(reqs[2]! - reqs[1]!).toBeLessThan(2500);
  expect(loads - loads0, 'trang không tải lại').toBe(0);
  expect([...seen].filter((x) => ['3', '2', '1'].includes(x)).sort()).toEqual(['1', '2', '3']);
  expect(s.phase).toBe('running');
  expect(s.distance).toBeGreaterThan(0);
  await expect(page.locator('[data-testid="run-stage"] canvas')).toBeVisible();
  await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
  await evidence(page, 'TC-213');
});
