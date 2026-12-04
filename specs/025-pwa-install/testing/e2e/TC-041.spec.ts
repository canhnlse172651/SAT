import { expect, test } from '@playwright/test';
import { HEAVY_CHUNK, cacheContents, closeOpened, hvPage, waitSw } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-6.6] TC-041 first launch of "/" (new service worker) up to S01: no 3D / chibi / map / store / temple / story / PDF file requested or cached; they load only on S26 / S24', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await hvPage(browser);
  const seen: string[] = [];
  page.on('request', (r) => seen.push(new URL(r.url()).pathname));
  page.context().on('request', (r) => seen.push(new URL(r.url()).pathname));
  // 1. Ghi mọi yêu cầu mạng tới khi S01 hiển thị
  await page.goto('/');
  await expect(page).toHaveURL(/\/hv$/);
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await waitSw(page);
  await page.waitForTimeout(3000);
  const heavy = [...new Set(seen.filter((p) => HEAVY_CHUNK.test(p)))];
  console.log('TC-041 requests until S01:', seen.length, 'heavy:', heavy);
  expect(heavy).toEqual([]);
  // 2. Liệt kê bộ nhớ đệm
  const c = await cacheContents(page);
  expect(Object.values(c.entries).flat().filter((u) => HEAVY_CHUNK.test(new URL(u).pathname))).toEqual([]);
  // they load when their screen opens: S24 (Cửa hàng 3D) and S26 (bản đồ)
  const before = seen.length;
  await page.goto('/tu-hoc/cua-hang');
  await expect.poll(() => seen.slice(before).some((p) => /\/assets\/(StorePage|figure|booth-scene)-/.test(p)), { timeout: 20_000 }).toBe(true);
  const mid = seen.length;
  await page.goto('/giai-tri');
  await expect.poll(() => seen.slice(mid).some((p) => /\/assets\/(VillagePage|city-scene|city-art|figure)-/.test(p)), { timeout: 20_000 }).toBe(true);
});
