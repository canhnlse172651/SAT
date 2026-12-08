/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { PHONE, blockChunk, closeExtra, closeOpened, dismissMapBoxes, error3d, evidence, expectError3d, label, newHv, village } from './helpers';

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
      let icons = -1;
      try { const v = JSON.parse(document.querySelector('[data-village]')?.getAttribute('data-village') ?? '{}'); scene = v.scene ?? 'none'; icons = v.icons ?? -1; } catch { /* mid-write */ }
      const box = [...document.querySelectorAll('[role=dialog]')].some((d) => d.textContent?.includes('Nhiệm vụ hôm nay'));
      const prev = w.__frames.at(-1);
      const load = !!document.querySelector('.village-loading[data-loading="page"]');
      if (load && !w.__first) {
        const o = document.querySelector('.village-loading[data-loading="page"]') as HTMLElement;
        const r = o.getBoundingClientRect();
        const pb = o.querySelector('[role=progressbar]');
        w.__first = { rect: [r.x, r.y, r.width, r.height], status: o.querySelector('[role=status]')?.textContent?.trim(), bar: pb?.getAttribute('aria-label') ?? (pb?.getAttribute('aria-labelledby') ? document.getElementById(pb.getAttribute('aria-labelledby')!)?.textContent : null), onTop: !!document.elementFromPoint(30, 28)?.closest('.village-loading'), bg: getComputedStyle(o).backgroundColor + ' ' + getComputedStyle(o).backgroundImage.slice(0, 60) };
      }
      if (!prev || prev.load !== load || prev.scene !== scene || prev.box !== box || prev.icons !== icons) w.__frames.push({ t: performance.now(), load, scene, box, icons });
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
    await expect.poll(async () => (await village(page).catch(() => ({}))).scene ?? 'loading', { timeout: 60_000 }).toBe('3d');
    await expect(page.getByRole('dialog').filter({ hasText: /Quy tắc trò chuyện|Nhiệm vụ hôm nay/ }).first()).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(500);
    const frames: any[] = await page.evaluate(() => (window as any).__frames);
    console.log(`[TC-099] ${slow ? 'slow' : 'normal'} frames`, JSON.stringify(frames.slice(0, 40).map((f) => [Math.round(f.t), f.load, f.scene, f.box, f.icons])));
    expect(frames[0].load, 'the first S26 frame already shows the loading screen').toBe(true);
    const gone = frames.find((f) => !f.load);
    const drawn = frames.find((f) => f.scene === '3d');
    expect(gone && drawn, 'gone and drawn').toBeTruthy();
    console.log(`[TC-099] gone − drawn = ${Math.round(gone.t - drawn.t)} ms`);
    expect(gone.t - drawn.t, 'gone ≤ 100 ms after scene = 3d (no long fade)').toBeLessThanOrEqual(100);
    expect(frames.filter((f) => f.load).every((f) => f.icons <= 0), 'icons = 0 while the loading screen shows').toBe(true);
    const box = frames.find((f) => f.box);
    if (box) expect(box.t, 'the daily box only after the loading screen').toBeGreaterThanOrEqual(gone.t);
    if (slow) expect(gone.t - frames[0].t, 'slow load: the screen stayed ≥ 3 s').toBeGreaterThanOrEqual(3000);
    await closeOpened();
  }
});

test('[019:AC-4.7] TC-099 no WebGL: no loading screen, the 3D error screen at once', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await page.addInitScript(PROBE);
  await fromS01(page);
  await expectError3d(page, 5000);
  const frames: any[] = await page.evaluate(() => (window as any).__frames);
  console.log('[TC-099] no WebGL frames', JSON.stringify(frames.map((f) => [Math.round(f.t), f.load, f.scene])));
  expect(frames.some((f) => f.load), 'never the loading screen').toBe(false);
  await evidence(page, 'TC-099', 'nowebgl');
});

test('[019:AC-4.7] TC-099 the 3D map cannot load: the loading screen stays through the retries and the one reload, then the 3D error screen', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: PHONE });
  const loads = await blockChunk(page, 'city-scene', Infinity);
  await fromS01(page);
  const t0 = Date.now();
  const seen: string[] = [];
  let errAt = -1;
  while (Date.now() - t0 < 30_000) {
    const st = await page.evaluate(() => ({
      // the app's loading screen, or (V26-99 fix, apps/web/public/boot-splash.js) the static splash shown while the page
      // reloads itself: both are the whole-window "Đang tải Giải trí…" screen the user sees
      load:
        !!document.querySelector('.village-loading[data-loading="page"]') ||
        [...document.querySelectorAll('[role=status]')].some((el) => {
          if (el.textContent?.trim() !== 'Đang tải Giải trí…') return false;
          let box: Element | null = el;
          while (box && getComputedStyle(box).position !== 'fixed') box = box.parentElement;
          const r = box?.getBoundingClientRect();
          return !!r && r.x <= 0 && r.y <= 0 && r.width >= innerWidth && r.height >= innerHeight;
        }),
      err: !!document.querySelector('[data-scene3d="error"]'),
      s26: !!document.querySelector('.village, [data-village]'),
      card: !!document.querySelector('.village-card'),
    })).catch(() => null);
    const t = Date.now() - t0;
    seen.push(st ? `${t}:${st.load ? 'L' : '-'}${st.err ? 'E' : '-'}${st.card ? 'C' : '-'}` : `${t}:nav`);
    if (st?.err) { errAt = t; break; }
    await page.waitForTimeout(100);
  }
  console.log('[TC-099] blocked: loads', JSON.stringify(loads.map((l) => l.t)), 'samples', seen.filter((_, i) => i % 2 === 0).join(' '));
  expect(errAt).toBeGreaterThan(0);
  // before the error: always the loading screen (or the document reloading), never a blank S26 or a 2D map
  const before = seen.slice(0, -1).filter((x) => !x.endsWith('nav'));
  const blanks = before.filter((x) => !x.includes(':L'));
  console.log('[TC-099] samples without the loading screen before the error', JSON.stringify(blanks));
  expect(blanks.length, 'the loading screen stays until the error screen replaces it').toBeLessThanOrEqual(1);
  expect(seen.some((x) => x.includes('C')), 'no 2D').toBe(false);
  expect(loads.length).toBe(6);
  await expectError3d(page);
  await evidence(page, 'TC-099', 'failed');
});

test('[019:AC-4.7] TC-099 back from the lobby: the loading screen (if shown) closes ≤ 0,5 s after "Quay lại bản đồ"', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await page.goto('/giai-tri');
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 40_000 }).toBe('3d');
  await dismissMapBoxes(page);
  await label(page, 'runner').focus();
  await page.keyboard.press('Enter');
  const back = page.getByRole('button', { name: 'Quay lại bản đồ' });
  await back.waitFor({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  await page.evaluate(PROBE);
  const t0 = Date.now();
  const tClick = await page.evaluate(() => performance.now());
  await back.click();
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 30_000 }).toBe('3d');
  await expect(page.locator('.village-loading[data-loading="page"]')).toHaveCount(0, { timeout: 5000 });
  const ms = Date.now() - t0;
  const frames: any[] = await page.evaluate(() => (window as any).__frames);
  const firstNoLoad = frames.find((f) => !f.load && f.scene === '3d') ?? frames.find((f) => !f.load);
  const shownLoad = frames.some((f) => f.load);
  console.log(`[TC-099] back: loading screen ${shownLoad ? 'shown' : 'not shown'}; frames ${JSON.stringify(frames.slice(0, 10).map((f) => [Math.round(f.t), f.load, f.scene]))}; poll done ${ms} ms; map frame at ${Math.round((firstNoLoad?.t ?? 0) - tClick)} ms after the click`);
  if (shownLoad) expect(firstNoLoad.t - tClick, 'closed ≤ 0,5 s after the click').toBeLessThanOrEqual(500);
  await expect(error3d(page)).toHaveCount(0);
  await evidence(page, 'TC-099', 'back');
});
