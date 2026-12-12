/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { closeExtra, closeOpened, evidence, newHv, quietMap } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const SMALL = { width: 360, height: 640 };
const RUNS = 5;
const p95 = (a: number[]) => [...a].sort((x, y) => x - y)[Math.ceil(0.95 * a.length) - 1]!;

/** rAF probe from the tap on "Giải trí": first S26 frame, the loading screen, the 3D map with top bar and list, the 2D grid. */
const PROBE = () => {
  const w = window as any;
  w.__p = { tap: null, first: null, firstLoad: null, ready: null, grid: null };
  addEventListener('pointerdown', (e) => { if ((e.target as Element)?.closest?.('a[href="/giai-tri"]')) w.__p.tap = performance.now(); }, true);
  const loop = () => {
    const p = w.__p;
    if (p.tap != null) {
      const s26 = document.querySelector('[data-screen="S26"]') || document.querySelector('.village-loading');
      const load = !!document.querySelector('.village-loading[data-loading="page"]');
      if (s26 && p.first == null) { p.first = performance.now(); p.firstLoad = load; }
      let scene = '';
      try { scene = JSON.parse(document.querySelector('[data-village]')?.getAttribute('data-village') ?? '{}').scene ?? ''; } catch { /* */ }
      const title = !!document.querySelector('.village h1');
      const list = document.querySelectorAll('.village-label[data-item]').length > 0;
      if (p.ready == null && !load && (scene === '3d' || scene === 'still') && title && list) p.ready = performance.now();
      if (p.grid == null && title && document.querySelector('.village-card') && /\d xu/.test(document.querySelector('.village')?.textContent ?? '')) p.grid = performance.now();
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
};

async function oneRun(browser: any, noWebGL: boolean) {
  const { page } = await newHv(browser, { viewport: SMALL, noWebGL });
  await quietMap(page);
  await page.addInitScript(PROBE);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (5 * 1024 * 1024) / 8 });
  await page.goto('/hv');
  await page.waitForLoadState('networkidle');
  let bytes = 0;
  const urls: string[] = [];
  cdp.on('Network.loadingFinished', (e: any) => { bytes += e.encodedDataLength; });
  cdp.on('Network.requestWillBeSent', (e: any) => { urls.push(e.request.url); });
  const tab = page.locator('a[href="/giai-tri"]').first();
  const b = (await tab.boundingBox())!;
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForFunction((k) => (window as any).__p[k] != null, noWebGL ? 'grid' : 'ready', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  const p = await page.evaluate(() => (window as any).__p);
  return { page, p, bytes, models: urls.filter((u) => /\.(glb|gltf|obj)(\?|$)/i.test(u)), urls };
}

test('[019:NFR-1] TC-055 S26 on 4G at 360 px: loading screen from the first frame, 3D map ≤ 3 s, ≤ 2 MB, no model files; 2D ≤ 2 s', async ({ browser }) => {
  test.setTimeout(600000);
  const t3d: number[] = [];
  for (let i = 0; i < RUNS; i++) {
    const r = await oneRun(browser, false);
    const ms = r.p.ready - r.p.tap;
    t3d.push(ms);
    console.log(`[TC-055] 3D run ${i + 1}: first frame loading=${r.p.firstLoad}, ready ${ms.toFixed(0)} ms, ${(r.bytes / 1024).toFixed(0)} KB, models ${r.models.length}`);
    expect(r.p.firstLoad, 'the first S26 frame shows "Đang tải Giải trí…"').toBe(true);
    expect(r.bytes, '≤ 2 MB extra').toBeLessThanOrEqual(2 * 1024 * 1024);
    expect(r.models, '0 3D model files').toEqual([]);
    if (i === 0) await evidence(r.page, 'TC-055', '3d');
    await closeOpened();
  }
  const t2d: number[] = [];
  for (let i = 0; i < RUNS; i++) {
    const r = await oneRun(browser, true);
    const ms = r.p.grid - r.p.tap;
    t2d.push(ms);
    console.log(`[TC-055] 2D run ${i + 1}: ${ms.toFixed(0)} ms, loading screen seen ${r.p.firstLoad}`);
    expect(r.p.firstLoad, 'no loading screen for the 2D map').toBe(false);
    if (i === 0) await evidence(r.page, 'TC-055', '2d');
    await closeOpened();
  }
  console.log(`[TC-055] p95 3D ${p95(t3d).toFixed(0)} ms, 2D ${p95(t2d).toFixed(0)} ms`);
  expect(p95(t3d), '3D p95 ≤ 3 s').toBeLessThanOrEqual(3000);
  expect(p95(t2d), '2D p95 ≤ 2 s').toBeLessThanOrEqual(2000);
});
