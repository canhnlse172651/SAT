import { expect, test, type Page } from '@playwright/test';
import { closeOpened, evidence, MAP, newHv, quietMap, S23, start3d } from './helpers';

test.afterAll(closeOpened);

function watchStarts(page: Page) {
  const starts: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/api/game/runs')) starts.push(r.url());
  });
  return starts;
}

test('[017:AC-12.13] TC-208 mở thẳng / tải lại S23 không có lượt trên thiết bị → S26, không bắt đầu lượt', async ({ browser }) => {
  test.setTimeout(150_000);
  // 1. WebGL bật
  const a = await newHv(browser);
  await quietMap(a.page);
  const sa = watchStarts(a.page);
  await a.page.goto(S23);
  await expect(a.page).toHaveURL(new RegExp(MAP + '$'), { timeout: 20_000 });
  await expect(a.page.locator('[data-scene3d="error"]').filter({ hasText: 'Không tải được hình 3D' })).toHaveCount(0);
  await expect(a.page.locator('.run-hud__countdown')).toHaveCount(0);
  expect(sa).toEqual([]);
  await evidence(a.page, 'TC-208', 1);
  // 2. WebGL tắt
  const b = await newHv(browser, { noWebGL: true });
  await quietMap(b.page);
  const sb = watchStarts(b.page);
  await b.page.goto(S23);
  await expect(b.page).toHaveURL(new RegExp(MAP + '$'), { timeout: 20_000 });
  await expect(b.page.locator('.run-hud__countdown')).toHaveCount(0);
  expect(sb).toEqual([]);
  await evidence(b.page, 'TC-208', 2);
  // 3. bắt đầu một lượt, rồi tải lại S23
  await start3d(a.page);
  expect(sa.length).toBe(1);
  await a.page.clock.resume();
  await a.page.reload();
  await expect(a.page).toHaveURL(new RegExp(MAP + '$'), { timeout: 20_000 });
  await a.page.waitForTimeout(1000);
  await expect(a.page.locator('.run-hud__countdown')).toHaveCount(0);
  expect(sa.length, 'không POST /api/game/runs khi tải lại').toBe(1);
  await evidence(a.page, 'TC-208', 3);
});
