/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-105 (2026-12-09): "Đến Cửa hàng" on a device where the 3D map cannot run: the 3D error screen of AC-11.7, no walk, no S24.
import { type Page, expect, test } from '@playwright/test';
import {
  PHONE, addresses, blockChunk, chooseToStore, closeExtra, closeOpened, error3d, evidence, expectError3d, storeWalkHv,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

async function errorScreen(page: Page, urls: string[], what: string, timeout: number) {
  await expectError3d(page, timeout);
  await expect(page).toHaveURL(/\/giai-tri$/);
  // the top bar with "Quay lại" and "Giải trí"
  await expect(page.getByRole('heading', { level: 1, name: 'Giải trí' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Quay lại' }).first()).toBeVisible();
  // no chibi, no goal, no [data-village]; nothing walks
  await expect(page.locator('[data-village]')).toHaveCount(0);
  await expect(page.locator('.village-map__canvas')).toHaveCount(0);
  await page.waitForTimeout(5000);
  await expect(error3d(page)).toBeVisible();
  await expect(page.locator('[data-village]')).toHaveCount(0);
  await expect(page).toHaveURL(/\/giai-tri$/);
  expect(urls.filter((u) => u.startsWith('/tu-hoc/cua-hang')), `${what}: never /tu-hoc/cua-hang`).toEqual([]);
}

test('[019:AC-18.2] TC-123 "Đến Cửa hàng" without WebGL: the 3D error screen, no walk, no S24', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await storeWalkHv(browser, { viewport: PHONE, noWebGL: true });
  const urls = addresses(page);
  await chooseToStore(page);
  await errorScreen(page, urls, 'no WebGL', 10_000);
  await evidence(page, 'TC-123', 'nowebgl');
});

test('[019:AC-18.2] TC-123 "Đến Cửa hàng" with the map chunk never loading: the 3D error screen, no walk, no S24', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await storeWalkHv(browser, { viewport: PHONE });
  const urls = addresses(page);
  const loads = await blockChunk(page, 'city-scene', Infinity);
  await chooseToStore(page);
  await errorScreen(page, urls, 'chunk blocked', 60_000);
  console.log('[TC-123] city-scene loads', JSON.stringify(loads.map((l) => [l.t, l.blocked])));
  expect(loads.length, 'the chunk was asked for').toBeGreaterThan(0);
  await evidence(page, 'TC-123', 'chunk');
});
