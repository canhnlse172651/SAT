/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { MAP_2D_NOTE, PHONE, closeExtra, closeOpened, evidence, newHv, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** rAF probe: per frame on S26 — loading screen shown, scene, daily box shown. */
const PROBE = () => {
  const w = window as any;
  w.__frames = [];
  const loop = () => {
    if (document.querySelector('[data-screen="S26"]') || document.querySelector('.village-loading')) {
      let scene = 'none';
      try { scene = JSON.parse(document.querySelector('[data-village]')?.getAttribute('data-village') ?? '{}').scene ?? 'none'; } catch { /* mid-write */ }
      const box = [...document.querySelectorAll('[role=dialog]')].some((d) => d.textContent?.includes('Nhiệm vụ hôm nay'));
      const prev = w.__frames.at(-1);
      const load = !!document.querySelector('.village-loading[data-loading="page"]');
      if (load && !w.__first) {
        const o = document.querySelector('.village-loading[data-loading="page"]') as HTMLElement;
        const r = o.getBoundingClientRect();
        const pb = o.querySelector('[role=progressbar]');
        w.__first = { rect: [r.x, r.y, r.width, r.height], status: o.querySelector('[role=status]')?.textContent?.trim(), bar: pb?.getAttribute('aria-label') ?? (pb?.getAttribute('aria-labelledby') ? document.getElementById(pb.getAttribute('aria-labelledby')!)?.textContent : null), onTop: !!document.elementFromPoint(30, 28)?.closest('.village-loading'), bg: getComputedStyle(o).backgroundColor + ' ' + getComputedStyle(o).backgroundImage.slice(0, 60) };
      }
      if (!prev || prev.load !== load || prev.scene !== scene || prev.box !== box) w.__frames.push({ t: performance.now(), load, scene, box });
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
};

async function fromS01(page: Page) {
  await page.goto('/hv');
  await page.getByRole('link', { name: 'Giải trí' }).first().click();
}

test('[019:AC-4.7] TC-099 "Đang tải Giải trí…" covers the whole window from the first frame until the 3D map is drawn', async ({ browser }) => {
  test.setTimeout(300000);
  for (const slow of [false, true]) {
    const { page } = await newHv(browser, { viewport: PHONE });
    await page.addInitScript(PROBE);
    if (slow) await page.route('**/assets/city-scene-*.js', async (r) => { await new Promise((res) => setTimeout(res, 3000)); await r.continue(); });
    await fromS01(page);
    await page.waitForFunction(() => (window as any).__first != null, null, { timeout: 30_000 });
    const first = await page.evaluate(() => (window as any).__first);
    console.log(`[TC-099] ${slow ? 'slow' : 'normal'} loading screen`, JSON.stringify(first));
    await evidence(page, 'TC-099', slow ? 'slow' : 'normal');
    // the loading screen: whole window over the top bar, a spinner (progressbar, same name) and the status line
    expect(first.rect[0] <= 0 && first.rect[1] <= 0 && first.rect[2] >= PHONE.width && first.rect[3] >= PHONE.height, 'covers the window').toBe(true);
    expect(first.status).toBe('Đang tải Giải trí…');
    expect(first.bar, 'the spinner is a progressbar named like the line').toBe('Đang tải Giải trí…');
    expect(first.onTop, 'the loading screen is over the top bar').toBe(true);
    // wait for the map, then the boxes
    await expect.poll(async () => (await village(page).catch(() => ({}))).scene ?? 'loading', { timeout: 60_000 }).toMatch(/^(3d|still)$/);
    await expect(page.getByRole('dialog').filter({ hasText: /Quy tắc trò chuyện|Nhiệm vụ hôm nay/ }).first()).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(500);
    const frames: any[] = await page.evaluate(() => (window as any).__frames);
    console.log(`[TC-099] ${slow ? 'slow' : 'normal'} frames`, JSON.stringify(frames.map((f) => [Math.round(f.t), f.load, f.scene, f.box])));
    expect(frames[0].load, 'the first S26 frame already shows the loading screen').toBe(true);
    const gone = frames.find((f) => !f.load);
    const drawn = frames.find((f) => f.scene === '3d' || f.scene === 'still');
    expect(gone && drawn, 'gone and drawn').toBeTruthy();
    expect(Math.abs(gone.t - drawn.t), 'gone when the map is drawn (± 1 frame / one state write)').toBeLessThanOrEqual(200);
    const box = frames.find((f) => f.box);
    if (box) expect(box.t, 'the daily box only after the loading screen').toBeGreaterThanOrEqual(gone.t);
    if (slow) expect(gone.t - frames[0].t, 'slow load: the screen stayed ≥ 3 s').toBeGreaterThanOrEqual(3000);
    await closeOpened();
  }
});

test('[019:AC-4.7] TC-099 no WebGL: no loading screen, the 2D map at once', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await page.addInitScript(PROBE);
  await fromS01(page);
  await expect(page.locator('.village-card').first()).toBeVisible({ timeout: 10_000 });
  const frames: any[] = await page.evaluate(() => (window as any).__frames);
  console.log('[TC-099] no WebGL frames', JSON.stringify(frames.map((f) => [Math.round(f.t), f.load, f.scene])));
  expect(frames.some((f) => f.load), 'never the loading screen').toBe(false);
  await evidence(page, 'TC-099', 'nowebgl');
});

test('[019:AC-4.7] TC-099 the 3D map cannot load: the loading screen gives way to the 2D map with its note', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await page.route('**/assets/city-scene-*.js', (r) => r.abort());
  await fromS01(page);
  await expect(page.locator('.village-card').first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(MAP_2D_NOTE)).toBeVisible();
  await expect(page.locator('.village-loading[data-loading="page"]')).toHaveCount(0);
  await evidence(page, 'TC-099', 'failed');
});
