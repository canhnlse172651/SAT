/* eslint-disable @typescript-eslint/no-explicit-any */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Page, expect, test } from '@playwright/test';
import { HD, MAIN_ROWS, PARK_ROWS, TALK_ROWS, call, clickAt, closeExtra, closeOpened, guideButton, hvOf, judged, newHv, newWorkspace, openMap, shotDir, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** Opens the menu and both submenus; returns every row's icon picture (data URL) by row name. */
async function iconsOf(page: Page) {
  const out: Record<string, string> = {};
  await clickAt(page, guideButton(page));
  await expect(page.locator('#village-guide-menu')).toBeVisible();
  const grab = async (sel: string) => {
    for (const [name, src] of await page.locator(`${sel} [role=menuitem]`).evaluateAll((els) =>
      els.map((e): [string, string] => [e.querySelector('.village-guide__name')?.textContent?.trim() ?? '', (e.querySelector('img.village-guide__icon') as HTMLImageElement | null)?.src ?? ''])))
      if (name) out[name] = src;
  };
  await grab('#village-guide-menu');
  for (const g of ['Giao tiếp', 'Công viên']) {
    const back = page.locator('.village-guide__back');
    if (await back.isVisible().catch(() => false)) await clickAt(page, back);
    await clickAt(page, page.getByRole('menuitem', { name: g, exact: true }));
    await expect(page.getByRole('menu', { name: g })).toBeVisible();
    await grab('#village-guide-submenu');
  }
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  return out;
}

/** One contact sheet of the icons (4 per row, 176 px each, names under them) saved as evidence. */
async function sheet(page: Page, icons: Record<string, string>, file: string) {
  const png: string = await page.evaluate(async (list) => {
    const c = document.createElement('canvas');
    const n = list.length;
    c.width = 4 * 200;
    c.height = Math.ceil(n / 4) * 220;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < n; i++) {
      const [name, src] = list[i]!;
      const img = new Image();
      img.src = src;
      await img.decode();
      const x = (i % 4) * 200 + 12;
      const y = Math.floor(i / 4) * 220 + 6;
      g.drawImage(img, x, y, 176, 176);
      g.strokeStyle = '#999';
      g.strokeRect(x, y, 176, 176);
      g.fillStyle = '#000';
      g.font = '14px sans-serif';
      g.fillText(name, x, y + 196);
    }
    return c.toDataURL('image/png');
  }, Object.entries(icons));
  const dir = shotDir();
  if (dir) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, file), Buffer.from(png.split(',')[1]!, 'base64'));
  }
}

/** Share of pixels that differ by more than `tol` in any channel between two pictures of the same size. */
async function diff(page: Page, a: string, b: string, tol = 40) {
  return page.evaluate(async ([x, y, t]) => {
    const load = async (src: string) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d')!; g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
    const p = await load(x as string);
    const q = await load(y as string);
    if (p.length !== q.length) return 1;
    let d = 0;
    for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i]! - q[i]!) > (t as number) || Math.abs(p[i + 1]! - q[i + 1]!) > (t as number) || Math.abs(p[i + 2]! - q[i + 2]!) > (t as number)) d++;
    return d / (p.length / 4);
  }, [a, b, tol] as const);
}

test('[019:AC-14.7] TC-091 the 3D icons are drawn from the map: the right place, filling the square, no chibi or marker, the same in every workspace', async ({ browser }) => {
  test.setTimeout(300000);
  const { page } = await newHv(browser, { viewport: HD });
  await call(page, 'POST', '/api/dev/city/bots', { count: 4 });
  await openMap(page);
  await expect.poll(async () => (await village(page)).icons, { timeout: 30_000 }).toBe(20);
  const a = await iconsOf(page);
  const names = [...MAIN_ROWS, ...TALK_ROWS, ...PARK_ROWS];
  expect(Object.keys(a).sort(), 'an icon for every row').toEqual([...names].sort());
  for (const n of names) expect(a[n], `${n}: a picture`).toMatch(/^(data:image|blob:|http)/);
  const span = (await village(page)).iconSpan;
  console.log('[TC-091] iconSpan', JSON.stringify(span));
  for (const [k, v] of Object.entries(span)) expect(Number(v), `iconSpan ${k} ≥ 0.8`).toBeGreaterThanOrEqual(0.8);
  await sheet(page, a, 'TC-091-icons-A.png');
  // 3. an HV of a second workspace
  const ws = await newWorkspace(browser);
  const b = await hvOf(browser, ws.page, { viewport: HD });
  await openMap(b.page);
  await expect.poll(async () => (await village(b.page)).icons, { timeout: 30_000 }).toBe(20);
  const bIcons = await iconsOf(b.page);
  await sheet(b.page, bIcons, 'TC-091-icons-B.png');
  const diffs: string[] = [];
  for (const n of names) {
    const d = await diff(page, a[n]!, bIcons[n]!);
    if (d > 0.02) diffs.push(`${n}: ${(d * 100).toFixed(1)} %`);
  }
  console.log('[TC-091] workspace differences', diffs.join(', ') || 'none');
  expect(diffs, 'the same icons in both workspaces').toEqual([]);
  judged('TC-091', {
    // QA 2026-12-09 06:15 re-run (clipping-plane "Chùa" icon): only "Chùa" changed against 2026-12-09-0010 — the gate + front
    // half of the main hall as a cut-out on the map's clear sky colour, still the same oblique view and the map's own colours
    // for the temple (iconSpan 0.91); the other 19 icons are unchanged.
    'each icon a square drawn from the 3D map, same colours and oblique view': true,
    // QA 2026-12-03 part 2 and 2026-12-08 12:42: 'Ga tàu' judged as lawn + a strip of track. QA 2026-12-08 17:30 re-run (fresh
    // build, TC-091-icons-A.png and the raw 88 × 88 icon): the brick station building with its clock tower in the middle of
    // the facade runs across the square, the head of the grey platform canopy over the tracks and the level crossing at the
    // left / top-left edge (the parked train only as a sliver under the canopy); the station + platform span ≈ 95 % of the
    // square's width — every icon shows its place of §7
    'every icon shows its place of §7, filling ≥ 80 % of the square (Ga tàu)': true,
    'no chibi (own or bot), target marker, floating name or glow in any icon': true,
  });
});
