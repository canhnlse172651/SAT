/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { MAIN_ROWS, PARK_ROWS, TALK_ROWS, clickAt, closeExtra, closeOpened, evidence, newHv, quietMap } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const SIZES = [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
];

/** In-page probes: map-ready time, all-20-icons time, click → menu-visible delays (rAF). */
const PROBE = () => {
  const w = window as any;
  w.__opens = [];
  w.__t0 = null;
  const shown = () => { const m = document.getElementById('village-guide-menu'); return !!m && m.getBoundingClientRect().height > 0 && getComputedStyle(m).visibility !== 'hidden'; };
  // only a click that opens the menu (it is closed at the press) starts the clock
  addEventListener('pointerdown', (e) => { if ((e.target as Element)?.closest?.('.village-zoom__guide') && !shown()) w.__t0 = performance.now(); }, true);
  const loop = () => {
    const raw = document.querySelector('[data-village]')?.getAttribute('data-village');
    if (raw) {
      try {
        const v = JSON.parse(raw);
        if (w.__ready == null && v.scene && v.scene !== 'loading') w.__ready = performance.now();
        if (w.__icons == null && v.icons >= 20) w.__icons = performance.now();
      } catch { /* mid-write */ }
    }
    const m = document.getElementById('village-guide-menu');
    if (w.__t0 != null && m && m.getBoundingClientRect().height > 0 && getComputedStyle(m).visibility !== 'hidden') {
      w.__opens.push(performance.now() - w.__t0);
      w.__t0 = null;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
};
const p95 = (a: number[]) => [...a].sort((x, y) => x - y)[Math.ceil(0.95 * a.length) - 1]!;

async function measurePanel(page: Page, sel: string) {
  return page.evaluate((s) => {
    const el = document.querySelector(s) as HTMLElement;
    const r = el.getBoundingClientRect();
    const rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const i = Math.ceil(rad * 0.3) + 3;
    const pts = [[r.left + i, r.top + i], [r.right - i, r.top + i], [r.left + i, r.bottom - i], [r.right - i, r.bottom - i]];
    const covered = pts.filter(([x, y]) => { const t = document.elementFromPoint(x!, y!); return !t || !el.contains(t); }).length;
    const list = el.querySelector('ul[role=menu]') as HTMLElement;
    const rows = [...el.querySelectorAll('[role=menuitem]')].map((e) => ({ name: e.textContent?.trim(), h: e.getBoundingClientRect().height }));
    return { x: r.x, y: r.y, w: r.width, h: r.height, covered, sh: list.scrollHeight, ch: list.clientHeight, gutter: list.offsetWidth - list.clientWidth, rows };
  }, sel);
}

for (const vp of SIZES)
  for (const dpr of [1, 2]) {
    const tag = `${vp.width}x${vp.height}@${dpr}`;
    test(`[019:AC-14.1][019:AC-14.3] TC-090 NFR-10 menu speed, icons and layout at ${tag}`, async ({ browser }) => {
      test.setTimeout(240000);
      const { page } = await newHv(browser, { viewport: vp, deviceScaleFactor: dpr });
      await quietMap(page);
      await page.addInitScript(PROBE);
      await page.goto('/giai-tri');
      await page.waitForFunction(() => (window as any).__ready != null, null, { timeout: 60_000 });
      const btn = page.locator('.village-zoom__guide');
      const menu = page.locator('#village-guide-menu');
      // 1. open / close 20 times, the first right after the map is ready
      for (let k = 0; k < 20; k++) {
        await clickAt(page, btn);
        await expect(menu).toBeVisible();
        await page.waitForTimeout(150);
        await clickAt(page, btn);
        await expect(menu).toBeHidden();
        await page.waitForTimeout(100);
      }
      const opens: number[] = await page.evaluate(() => (window as any).__opens);
      // 2. icons
      await page.waitForFunction(() => (window as any).__icons != null, null, { timeout: 30_000 });
      const iconsMs = await page.evaluate(() => (window as any).__icons - (window as any).__ready);
      console.log(`[TC-090] ${tag} open p95 ${p95(opens).toFixed(1)} ms (n ${opens.length}, max ${Math.max(...opens).toFixed(1)}), icons ${iconsMs.toFixed(0)} ms`);
      expect(opens.length).toBe(20);
      expect.soft(p95(opens), `${tag}: menu shown p95`).toBeLessThanOrEqual(100);
      expect.soft(iconsMs, `${tag}: 20 icons ready`).toBeLessThanOrEqual(2000);
      // 3. button, menu
      const bb = (await btn.boundingBox())!;
      expect(Math.round(bb.width), `${tag}: button 48 px`).toBe(48);
      expect(Math.round(bb.height)).toBe(48);
      await clickAt(page, btn);
      await expect(menu).toBeVisible();
      await page.waitForTimeout(400);
      const main = '.village-guide:not(.village-guide--sub)';
      const m = await measurePanel(page, main);
      const icons = async (sel: string) =>
        page.evaluate((q) => [...document.querySelectorAll<HTMLImageElement>(q + ' img.village-guide__icon')].map((i) => {
          const r = i.getBoundingClientRect();
          return { w: r.width, h: r.height, nw: i.naturalWidth, nh: i.naturalHeight };
        }), sel);
      const checkIcons = (list: any[], where: string) => {
        expect(list.length, `${where}: icons`).toBeGreaterThan(0);
        for (const i of list) {
          expect(Math.abs(i.w - i.h), `${where}: square`).toBeLessThan(0.5);
          expect(i.w, `${where}: ≥ 44 px`).toBeGreaterThanOrEqual(44);
          expect(i.nw, `${where}: picture ≥ 2 × shown × dpr`).toBeGreaterThanOrEqual(Math.floor(2 * i.w * dpr));
          expect(i.nw).toBe(i.nh);
        }
      };
      const inWin = (b: any) => b.x >= -0.5 && b.y >= -0.5 && b.x + b.w <= vp.width + 0.5 && b.y + b.h <= vp.height + 0.5;
      const layout = (b: any, where: string, n: string[]) => {
        expect(inWin(b), `${where}: inside the window`).toBe(true);
        expect(b.covered, `${where}: covered corners`).toBe(0);
        expect(b.gutter, `${where}: no scrollbar`).toBe(0);
        expect(b.rows.filter((r: any) => !/^Quay lại/.test(r.name)).map((r: any) => r.name), `${where}: rows`).toEqual(n);
        for (const r of b.rows) expect(r.h, `${where}: row ${r.name} ≥ 44`).toBeGreaterThanOrEqual(44);
        if (vp.width >= 1024) expect(b.w, `${where}: ≤ 280 px wide`).toBeLessThanOrEqual(280);
      };
      checkIcons(await icons(main), `${tag} menu`);
      layout(m, `${tag} menu`, MAIN_ROWS);
      // the 8 main rows fit without scrolling at every size (a submenu may scroll: TC-097)
      expect(m.sh, `${tag} menu: no scrolling needed`).toBeLessThanOrEqual(m.ch);
      if (vp.width <= 430) expect(m.h, `${tag}: menu ≤ 70 % of the height`).toBeLessThanOrEqual(0.7 * vp.height);
      await evidence(page, 'TC-090', `${tag}-menu`);
      // 4. the two submenus
      for (const [group, rows] of [['Giao tiếp', TALK_ROWS], ['Công viên', PARK_ROWS]] as [string, string[]][]) {
        const back = page.locator('.village-guide__back');
        if (await back.isVisible().catch(() => false)) await clickAt(page, back);
        await clickAt(page, page.getByRole('menuitem', { name: group, exact: true }));
        await expect(page.getByRole('menu', { name: group })).toBeVisible();
        await page.waitForTimeout(400);
        const s = await measurePanel(page, '.village-guide--sub');
        const m2 = await page.evaluate((sel) => { const r = document.querySelector(sel)!.getBoundingClientRect(); return { y: r.y, h: r.height }; }, main);
        console.log(`[TC-090] ${tag} ${group}`, JSON.stringify({ x: s.x, y: s.y, w: s.w, h: s.h, sh: s.sh, ch: s.ch, mainH: m2.h }));
        expect(Math.abs(m2.h - m.h), `${tag} ${group}: menu height change`).toBeLessThanOrEqual(0.5);
        layout(s, `${tag} ${group}`, rows);
        checkIcons(await icons('.village-guide--sub'), `${tag} ${group}`);
        if (group === 'Giao tiếp') await evidence(page, 'TC-090', `${tag}-sub`);
      }
    });
  }
