/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import {
  PHONE, api, bodyPoint, bringIntoView, clickAt, closeExtra, closeOpened, dismissMapBoxes, evidence, guideButton, label, newHv, quietMap, setBalance,
  village, voc30,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Clicks the body of building `id`, waits for its screen (`url`), returns the facing read at the door. */
async function open(page: Page, id: string, url: RegExp) {
  await bringIntoView(page, id);
  const [x, y] = await bodyPoint(page, id);
  // every write of [data-village] watched in the page (screens without a loading screen open on arrival, faster than a poll)
  await page.evaluate((door) => {
    const w = window as any;
    w.__doorFacing = null;
    w.__doorObs?.disconnect();
    const el = document.querySelector('[data-village]')!;
    w.__doorObs = new MutationObserver(() => {
      try {
        const v = JSON.parse(el.getAttribute('data-village') ?? '{}');
        const d = v.doors?.[door];
        if (v.player && d && Math.hypot(v.player.x - d[0], v.player.z - d[1]) < 0.1) w.__doorFacing = v.player.facing;
      } catch { /* mid-write */ }
    });
    w.__doorObs.observe(el, { attributes: true, attributeFilter: ['data-village'] });
  }, id);
  await page.mouse.click(x, y);
  await expect(page).toHaveURL(url, { timeout: 50_000 });
  return page.evaluate(() => (window as any).__doorFacing as number | null);
}

/** Clicks `back`, polls every 50 ms until the page loading screen is gone and scene = 3d; returns ms and whether it showed. */
async function backToMap(page: Page, back: ReturnType<Page['getByRole']>) {
  await back.waitFor({ timeout: 40_000 });
  await page.waitForTimeout(1500);
  const t0 = Date.now();
  await back.click();
  let loadingSeen = false;
  while (Date.now() - t0 < 40_000) {
    const st = await page.evaluate(() => {
      let scene = '';
      try {
        scene = JSON.parse(document.querySelector('[data-village]')?.getAttribute('data-village') ?? '{}').scene ?? '';
      } catch { /* mid-write */ }
      return { load: !!document.querySelector('.village-loading[data-loading="page"]'), scene };
    }).catch(() => ({ load: false, scene: '' }));
    if (st.load) loadingSeen = true;
    if (!st.load && st.scene === '3d') return { ms: Date.now() - t0, loadingSeen };
    await page.waitForTimeout(50);
  }
  throw new Error('the map did not come back');
}

async function standing(page: Page) {
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(false);
  await page.waitForTimeout(700);
  return village(page);
}

test('[019:AC-4.12] TC-115 the map is kept during a Giải trí visit: back from S27 / S24 / S28 / S31 / S32 at once; rebuilt after S01 or > 60 s hidden', async ({ browser }) => {
  test.setTimeout(900_000);
  const { ctx, page } = await newHv(browser, { viewport: PHONE });
  await setBalance(page, 500);
  await voc30(page);
  await quietMap(page);
  // 1. S26 from S01
  await page.goto('/hv');
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Giải trí' }).click();
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 40_000 }).toBe('3d');
  await dismissMapBoxes(page);
  const top = await page.evaluate(() => document.querySelector<HTMLElement>('.village-bar')!.getBoundingClientRect().bottom);
  const cy = (PHONE.height + top) / 2;
  const results: any[] = [];
  // 2 – 3. through each screen and back
  const trips: [string, RegExp, string][] = [
    ['runner', /\/giai-tri\/chay-cung-chibi$/, 'Quay lại bản đồ'],
    ['store', /\/tu-hoc\/cua-hang/, 'Quay lại'],
    ['lucky', /\/giai-tri\/so-may-man/, 'Quay lại'],
    ['conv1', /\/giai-tri\/nha-hang/, 'Quay lại'],
    ['temple', /\/giai-tri\/chua/, 'Quay lại'],
  ];
  for (const [id, url, backName] of trips) {
    const f = await open(page, id, url);
    // the topic / temple / lucky screens may show their own first-time boxes: close them like a user
    for (const name of ['Tôi đã hiểu', 'Đóng', 'Bắt đầu']) {
      const b = page.getByRole('dialog').getByRole('button', { name, exact: true });
      if (await b.isVisible().catch(() => false)) await b.click().catch(() => undefined);
    }
    const r = await backToMap(page, page.getByRole('button', { name: backName, exact: true }).first());
    const v = await standing(page);
    const d = v.doors[id] as number[];
    const row = {
      id, ms: r.ms, loadingSeen: r.loadingSeen, at: Math.hypot(v.player.x - d[0]!, v.player.z - d[1]!),
      backTurn: f === null ? null : Math.abs(wrap(v.player.facing - f - Math.PI)), zoom: v.zoom, sx: v.player.sx - PHONE.width / 2, sy: v.player.sy - cy,
      // the view cannot centre the chibi when its target is held at the forest edge (AC-5.1)
      target: v.target, map: v.map, ppm: v.pxPerMetre,
    };
    results.push(row);
    console.log('[TC-115]', JSON.stringify(row));
    await evidence(page, 'TC-115', `back-${id}`);
    // the list, buttons and "Chỉ đường" work like on a first opening
    await clickAt(page, guideButton(page));
    await expect(page.getByRole('menu', { name: 'Chỉ đường' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(label(page, 'runner')).toBeVisible();
  }
  // 4. "Quay lại" to S01, "Giải trí" again: rebuilt, chibi at the plaza
  await page.getByRole('button', { name: 'Quay lại', exact: true }).first().click();
  await expect(page).toHaveURL(/\/hv$/);
  await page.waitForTimeout(1000);
  let sawLoading = false;
  const probe = setInterval(() => {
    void page.locator('.village-loading[data-loading="page"]').count().then((n) => { if (n) sawLoading = true; }).catch(() => undefined);
  }, 50);
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Giải trí' }).click();
  await expect.poll(async () => (await village(page).catch(() => ({}))).scene, { timeout: 40_000 }).toBe('3d');
  clearInterval(probe);
  await dismissMapBoxes(page);
  let v = await village(page);
  const s4 = { sawLoading, atSpawn: v.player.x === v.spawn.x && v.player.z === v.spawn.z };
  console.log('[TC-115] step 4', JSON.stringify(s4));
  // 5 – 6. S27 open, the page hidden 65 s / 20 s, back, "Quay lại bản đồ"
  const hidden: any[] = [];
  for (const secs of [65, 20]) {
    await bringIntoView(page, 'runner');
    await open(page, 'runner', /\/giai-tri\/chay-cung-chibi$/);
    const other = await ctx.newPage();
    await other.goto('/hv').catch(() => undefined);
    await other.bringToFront();
    await page.waitForTimeout(500);
    const vis = await page.evaluate(() => document.visibilityState);
    const cdp = vis === 'hidden' ? null : await ctx.newCDPSession(page);
    // a background tab: if bringing another tab to the front does not hide this one (headless), CDP hides it
    if (cdp) await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false }).catch(() => undefined);
    if (cdp) await cdp.send('Page.setWebLifecycleState', { state: 'frozen' }).catch(() => undefined);
    await page.waitForTimeout(secs * 1000);
    if (cdp) await cdp.send('Page.setWebLifecycleState', { state: 'active' }).catch(() => undefined);
    await page.bringToFront();
    await other.close();
    const r = await backToMap(page, page.getByRole('button', { name: 'Quay lại bản đồ' }));
    v = await standing(page);
    const d = v.doors.runner as number[];
    const row = { secs, visibilityWhileAway: vis, ms: r.ms, loadingSeen: r.loadingSeen, atDoor: Math.hypot(v.player.x - d[0]!, v.player.z - d[1]!) };
    hidden.push(row);
    console.log('[TC-115] hidden', JSON.stringify(row));
  }
  await evidence(page, 'TC-115', 'final');
  // expectations
  for (const r of results) {
    expect.soft(r.ms, `${r.id}: back ≤ 0,5 s`).toBeLessThanOrEqual(500);
    expect.soft(r.loadingSeen, `${r.id}: no rebuild (no loading screen)`).toBe(false);
    expect.soft(r.at, `${r.id}: at doors.${r.id}`).toBeLessThanOrEqual(0.05);
    expect.soft(r.backTurn, `${r.id}: back to the door`).not.toBeNull();
    if (r.backTurn !== null) expect.soft(r.backTurn, `${r.id}: back to the door (± 0,1 rad)`).toBeLessThanOrEqual(0.1);
    expect.soft(Math.abs(r.zoom - 0.5), `${r.id}: zoom 0,5`).toBeLessThanOrEqual(0.01);
    // AC-4.3 / AC-5.1: centred unless the view is held at the forest edge (the temple's door is 18 m from the west edge)
    const half = (PHONE.width / 2) / r.ppm;
    const atEdge = r.target[0] - r.map[0] < half * 1.5 || r.map[1] - r.target[0] < half * 1.5;
    if (!atEdge) {
      expect.soft(Math.abs(r.sx), `${r.id}: centred x`).toBeLessThanOrEqual(4);
      expect.soft(Math.abs(r.sy), `${r.id}: centred y`).toBeLessThanOrEqual(4);
    } else console.log(`[TC-115] ${r.id}: view held at the forest edge (target ${r.target}, map ${r.map}, half view ${half.toFixed(1)} m)`);
  }
  expect.soft(s4.sawLoading, 'step 4: rebuilt with "Đang tải Giải trí…"').toBe(true);
  expect.soft(s4.atSpawn, 'step 4: the chibi at the plaza').toBe(true);
  expect.soft(hidden[0].visibilityWhileAway, 'step 5: the page was really hidden').toBe('hidden');
  expect.soft(hidden[0].loadingSeen, 'step 5: > 60 s hidden → rebuilt').toBe(true);
  expect.soft(hidden[0].atDoor, 'step 5: in front of "Chạy cùng chibi"').toBeLessThanOrEqual(0.05);
  expect.soft(hidden[1].loadingSeen, 'step 6: 20 s → shown at once').toBe(false);
  expect.soft(hidden[1].ms, 'step 6: ≤ 0,5 s').toBeLessThanOrEqual(500);
  void api;
});
