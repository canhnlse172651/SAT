/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { closeOpened, evidence, openMap3d, seedHv, story } from './helpers';

test.afterEach(closeOpened);

// Steps 1 and 3 of TC-141 (4G, 360 px). Step 2 (S31 readyMs of the perf profiles mid / low / desktop) is read from
// `node .sdd/scripts/sdd.mjs run perf` summaries, not from this script.
test('[022:NFR-11] TC-141 4G, 360 px: S31 from S26 — top bar + skeleton ≤ 2 s; ≤ 800 KB extra first, ≤ 300 KB for a second topic (no shared Hanzi font), 0 model files', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page, ctx } = await seedHv(browser, 3, { viewport: { width: 360, height: 640 } });
  await openMap3d(page);
  await page.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (1.5 * 1024 * 1024) / 8 });
  let sizes = new Map<string, number>();
  const urls = new Map<string, string>();
  cdp.on('Network.requestWillBeSent', (e: any) => urls.set(e.requestId, e.request.url));
  cdp.on('Network.loadingFinished', (e: any) => sizes.set(e.requestId, e.encodedDataLength));
  const tally = () => {
    let total = 0;
    let fonts = 0;
    const files: string[] = [];
    for (const [id, n] of sizes) {
      const u = urls.get(id) ?? '';
      if (u.includes('/api/')) continue;
      if (/\.woff2(\?|$)/.test(u)) {
        fonts += n;
        continue;
      }
      total += n;
      files.push(`${u.split('/').pop()}:${Math.round(n / 1024)}K`);
    }
    return { total, fonts, files };
  };
  const ready = async (p: Page) =>
    expect.poll(async () => (await story(p).catch(() => ({}))).phase, { timeout: 60_000, intervals: [100] }).toMatch(/^(await|stage|finished|review)$/);

  // 1. S31 Nhà hàng from S26 (the list item opens it at once): top bar + skeleton
  const item = page.locator('.village-label[data-item="conv1"]');
  await item.focus();
  const t0 = Date.now();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Nhà hàng · 餐厅 cāntīng' })).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('[aria-busy="true"], [data-scene3d]').first()).toBeAttached({ timeout: 30_000 });
  const tBar = Date.now() - t0;
  await ready(page);
  const tReady = Date.now() - t0;
  await page.waitForTimeout(1500);
  const first = tally();
  await evidence(page, 'TC-141', 1);
  // 3b. a second topic (Khách sạn) after the first
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(page).toHaveURL(/\/giai-tri$/, { timeout: 30_000 });
  await page.waitForTimeout(1500);
  sizes = new Map();
  const item2 = page.locator('.village-label[data-item="conv2"]');
  await item2.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/giai-tri\/giao-tiep\/khach-san$/, { timeout: 30_000 });
  await ready(page);
  await page.waitForTimeout(1500);
  const second = tally();
  console.log('[TC-141]', JSON.stringify({ tBar, tReady4G: tReady, firstKB: Math.round(first.total / 1024), firstFontsKB: Math.round(first.fonts / 1024), secondKB: Math.round(second.total / 1024), secondFontsKB: Math.round(second.fonts / 1024) }), first.files.join(' '), '|', second.files.join(' '));
  expect(tBar, 'top bar + skeleton ≤ 2 s').toBeLessThanOrEqual(2000);
  expect(first.total, 'first S31 ≤ 800 KB extra (compressed, no woff2)').toBeLessThanOrEqual(800 * 1024);
  expect(second.total, 'second topic ≤ 300 KB extra').toBeLessThanOrEqual(300 * 1024);
  expect([...first.files, ...second.files].filter((f) => /\.(glb|gltf|obj|fbx)\b/i.test(f)), 'no 3D model files').toEqual([]);
});
