/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { closeOpened, evidence, openMap3d, seedHv, story } from './helpers';

test.afterEach(closeOpened);

test('[022:NFR-11] TC-141 4G, 360 px: S31 from S26 — non-3D part ≤ 2 s, 3D room ≤ 3 s, ≤ 800 KB extra, 0 model files', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page, ctx } = await seedHv(browser, 3, { viewport: { width: 360, height: 640 } });
  await openMap3d(page);
  await page.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (1.5 * 1024 * 1024) / 8 });
  const sizes = new Map<string, number>();
  const urls = new Map<string, string>();
  cdp.on('Network.requestWillBeSent', (e: any) => urls.set(e.requestId, e.request.url));
  cdp.on('Network.loadingFinished', (e: any) => sizes.set(e.requestId, e.encodedDataLength));
  // open S31 from S26 (the equivalent list item, which opens at once)
  const item = page.locator('.village-label[data-item="conv1"]');
  await item.focus();
  const t0 = Date.now();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Nhà hàng · 餐厅 cāntīng' })).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.story-panel').last()).toBeVisible({ timeout: 30_000 });
  const tUi = Date.now() - t0;
  const view3d = (await story(page)).view;
  await expect
    .poll(async () => {
      const raw = await page.locator('[data-anchors]').first().getAttribute('data-anchors').catch(() => null);
      return raw ? Object.keys(JSON.parse(raw)).includes('you') && (await page.locator('.story-stage canvas').count()) > 0 : false;
    }, { timeout: 30_000, intervals: [50] })
    .toBe(true);
  const t3d = Date.now() - t0;
  await page.waitForTimeout(1500);
  let total = 0;
  const files: string[] = [];
  for (const [id, n] of sizes) {
    const u = urls.get(id) ?? '';
    if (u.includes('/api/')) continue;
    total += n;
    files.push(`${u.split('/').pop()}:${Math.round(n / 1024)}K`);
  }
  console.log('[TC-141] ui', tUi, 'ms, 3d', t3d, 'ms, view', view3d, 'extra', Math.round(total / 1024), 'KB', files.join(' '));
  expect(view3d).toBe('3d');
  expect(tUi, 'bar + bottom panel ≤ 2 s').toBeLessThanOrEqual(2000);
  expect(t3d, '3D room ≤ 3 s').toBeLessThanOrEqual(3000);
  expect(total, '≤ 800 KB extra (compressed)').toBeLessThanOrEqual(800 * 1024);
  expect(files.filter((f) => /\.(glb|gltf|obj|fbx)\b/i.test(f)), 'no 3D model files').toEqual([]);
  await evidence(page, 'TC-141', 1);
});
