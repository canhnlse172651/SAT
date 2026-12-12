import { expect, test } from '@playwright/test';
import { closeOpened, evidence, expectOfflineState, gvPage, offlineHeading, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-5.2] TC-028 network up but the navigation document answers after 15 s: "Không có kết nối mạng" after about 10 s', async ({ browser }) => {
  test.setTimeout(90_000);
  const { ctx, page } = await gvPage(browser);
  await page.goto('/gv');
  await expect(page).toHaveTitle(/Dashboard/);
  await waitSw(page);
  // 1. Trì hoãn phản hồi của tài liệu điều hướng 15 s (the request the service worker sends to the server)
  await ctx.route('**/gv', async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    await new Promise((r) => setTimeout(r, 15_000));
    await route.continue().catch(() => undefined);
  });
  // 2. Tải lại T01
  const t0 = Date.now();
  void page.reload().catch(() => undefined);
  await expect(offlineHeading(page)).toBeVisible({ timeout: 14_000 });
  const ms = Date.now() - t0;
  console.log('TC-028 offline state after', ms, 'ms');
  expect(ms).toBeGreaterThanOrEqual(9_000);
  expect(ms).toBeLessThanOrEqual(12_500);
  await expectOfflineState(page);
  await evidence(page, 'TC-028', 1);
});
