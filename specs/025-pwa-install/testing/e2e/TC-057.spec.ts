import { expect, test } from '@playwright/test';
import { HEAVY_CHUNK, cacheContents, closeOpened, hvPage, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:NFR-2] TC-057 first launch: everything the service worker keeps on the device ≤ 1 MB and 0 3D / PDF files', async ({ browser }) => {
  const { page } = await hvPage(browser);
  // Lần mở đầu tiên
  await page.goto('/');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await waitSw(page);
  // 1. Tổng kích thước mọi mục trong bộ nhớ đệm của service worker
  const c = await cacheContents(page);
  console.log('TC-057 cache bytes', c.bytes, JSON.stringify(c.entries));
  expect(c.bytes).toBeGreaterThan(0);
  expect(c.bytes).toBeLessThanOrEqual(1024 * 1024);
  expect(Object.values(c.entries).flat().filter((u) => HEAVY_CHUNK.test(new URL(u).pathname) || /\.pdf$/.test(u))).toEqual([]);
});
