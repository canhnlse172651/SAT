import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvPage, offlineHeading, waitSw } from './helpers';

test.afterEach(closeOpened);

const cityState = async (page: import('@playwright/test').Page) =>
  JSON.parse((await page.locator('.city-layer').first().getAttribute('data-city', { timeout: 3000 }).catch(() => null)) ?? '{}');

test('[025:AC-5.7] TC-034 S26 open, network off 5 s then back: S26 stays and the city reconnects as 020, no "Không có kết nối mạng"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await hvPage(browser, { viewport: { width: 1280, height: 720 } });
  await page.goto('/hv');
  await waitSw(page);
  // S26 đang mở
  await page.goto('/giai-tri');
  await expect.poll(async () => (await cityState(page)).connection, { timeout: 40_000 }).toBe('online');
  // 1. setOffline(true) 5 s rồi false
  await ctx.setOffline(true);
  await page.waitForTimeout(5000);
  await expect(offlineHeading(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-034', 1);
  await ctx.setOffline(false);
  await expect.poll(async () => (await cityState(page)).connection, { timeout: 30_000 }).toBe('online');
  await expect(offlineHeading(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-034', 2);
});
