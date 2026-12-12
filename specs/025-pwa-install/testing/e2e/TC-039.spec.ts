import { expect, test } from '@playwright/test';
import { cacheContents, closeOpened, evidence, expectOfflineState, hvPage, logout, offlineHeading, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-6.4] TC-039 installed app, HV signs out: "/" online → A01; offline → "Không có kết nối mạng", no HV data in the caches', async ({ browser }) => {
  test.setTimeout(90_000);
  const { ctx, page } = await hvPage(browser, { installed: true });
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await waitSw(page);
  const me = await page.evaluate(async () => (await (await fetch('/api/session')).json()).user as { displayName: string });
  // 1. Đăng xuất
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Tài khoản' }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  await logout(page);
  // 2. Mở lại / có mạng → A01
  await page.goto('/');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await evidence(page, 'TC-039', 2);
  // 3. setOffline(true), mở lại /
  await ctx.setOffline(true);
  await page.goto('/');
  await expect(offlineHeading(page)).toBeVisible({ timeout: 3000 });
  await expectOfflineState(page);
  const c = await cacheContents(page);
  expect(Object.values(c.entries).flat().filter((u) => u.includes('/api/'))).toEqual([]);
  expect(c.text.includes(me.displayName)).toBe(false);
  expect(await page.content()).not.toContain(me.displayName);
  await evidence(page, 'TC-039', 3);
});
