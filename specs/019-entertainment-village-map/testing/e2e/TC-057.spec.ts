/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, label, newHv, openMap, setBalance, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const p95 = (a: number[]) => [...a].sort((x, y) => x - y)[Math.ceil(0.95 * a.length) - 1]!;

/** rAF probe: from an Enter on a floating name — the loading screen, S27, the lobby's 3D figure drawn, S24. */
const PROBE = () => {
  const w = window as any;
  const reset = () => { w.__q = { t0: null, loading: null, s27: null, fig: null, s24: null }; };
  reset();
  w.__reset = reset;
  addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.target as Element)?.closest?.('.village-label')) w.__q.t0 = performance.now(); }, true);
  const loop = () => {
    const q = w.__q;
    if (q.t0 != null) {
      const now = performance.now();
      if (q.loading == null && document.querySelector('.village-loading[data-loading="loading"]')) q.loading = now;
      if (q.s27 == null && document.querySelector('[data-screen="S27"] .lobby__panel')) q.s27 = now;
      const c = document.querySelector('.lobby__chibi canvas') as HTMLCanvasElement | null;
      if (q.fig == null && c && c.width > 0) q.fig = now;
      if (q.s24 == null && location.pathname.startsWith('/tu-hoc/cua-hang') && document.querySelector('[data-screen="S24"], canvas, h1')) q.s24 = now;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
};

test('[019:NFR-3] TC-057 on 4G: tap → loading ≤ 100 ms, → S27 ≤ 2 s, → 3D figure ≤ 3 s; "Cửa hàng" → S24 ≤ 1 s (p95)', async ({ browser }) => {
  test.setTimeout(600000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 100);
  await page.addInitScript(PROBE);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (5 * 1024 * 1024) / 8 });
  const loading: number[] = [];
  const s27: number[] = [];
  const fig: number[] = [];
  const s24: number[] = [];
  for (let i = 0; i < 6; i++) {
    const id = i % 2 ? 'quiz' : 'runner';
    await openMap(page);
    await label(page, id).focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => (window as any).__q.fig != null, null, { timeout: 60_000 });
    const q = await page.evaluate(() => (window as any).__q);
    loading.push(q.loading - q.t0);
    s27.push(q.s27 - q.t0);
    fig.push(q.fig - q.t0);
    console.log(`[TC-057] ${id}: loading ${(q.loading - q.t0).toFixed(0)} ms, S27 ${(q.s27 - q.t0).toFixed(0)} ms, figure ${(q.fig - q.t0).toFixed(0)} ms`);
  }
  for (let i = 0; i < 5; i++) {
    await openMap(page);
    await label(page, 'store').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => (window as any).__q.s24 != null, null, { timeout: 30_000 });
    const q = await page.evaluate(() => (window as any).__q);
    s24.push(q.s24 - q.t0);
    console.log(`[TC-057] store: S24 ${(q.s24 - q.t0).toFixed(0)} ms`);
  }
  console.log(`[TC-057] p95 loading ${p95(loading).toFixed(0)}, S27 ${p95(s27).toFixed(0)}, figure ${p95(fig).toFixed(0)}, S24 ${p95(s24).toFixed(0)} ms`);
  expect(p95(loading), 'tap → loading screen').toBeLessThanOrEqual(100);
  expect(p95(s27), 'tap → S27').toBeLessThanOrEqual(2000);
  expect(p95(fig), 'tap → 3D figure').toBeLessThanOrEqual(3000);
  expect(p95(s24), '"Cửa hàng" → S24').toBeLessThanOrEqual(1000);
});
