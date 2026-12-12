/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { HD, PHONE, clickAt, closeExtra, closeOpened, dismissMapBoxes, drag, evidence, label, newHv, openMap, village, waitScene } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

async function nameState(page: Page, id: string) {
  return label(page, id).evaluate((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { under: el.hasAttribute('data-under-bar'), opacity: Number(s.opacity), pe: s.pointerEvents, x: r.x, y: r.y, w: r.width, h: r.height };
  });
}
/** Visible names: their touch boxes (+ lift) for the "pushed up by a hidden name" check. */
async function visibleBoxes(page: Page) {
  const v = await village(page);
  const boxes = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.village-label[data-item]')].map((el) => {
      // QA 2026-12-08: the touch box (the label itself, 46 px tall), not the pill — names are raised so that neither two
      // pills nor two touch areas overlap (AC-4.6), so a raise is legitimate when the touch boxes would overlap
      const r = el.getBoundingClientRect();
      return { id: el.dataset.item!, x: r.x, y: r.y, w: r.width, h: r.height, under: el.hasAttribute('data-under-bar') };
    }),
  );
  return boxes.map((b) => ({ ...b, lift: Number(v.labels?.[b.id] ?? 0) }));
}
/** No visible name is raised unless, unraised, it would overlap another visible name (a hidden one never pushes). */
function pushedByHidden(boxes: Awaited<ReturnType<typeof visibleBoxes>>) {
  const vis = boxes.filter((b) => !b.under);
  const bad: string[] = [];
  for (const b of vis.filter((x) => x.lift > 0)) {
    const y0 = b.y + b.lift;
    const hit = vis.some((o) => o.id !== b.id && b.x < o.x + o.w && o.x < b.x + b.w && y0 < o.y + o.lift + o.h && o.y + o.lift < y0 + b.h);
    if (!hit) bad.push(b.id);
  }
  return bad;
}
/**
 * Test case 2026-12-08: which points of the (hidden) name's box have a building body behind them — a mouse hover over
 * the map highlights the building under the pointer (AC-4.5; the hidden name takes no pointer, so the map is hit-tested
 * as if the name were not there). Returns a point with nothing behind and a point on the "Cửa hàng" body (roof).
 */
async function probeBox(page: Page, box: { x: number; y: number; w: number; h: number }) {
  let free: [number, number] | null = null;
  let roof: [number, number] | null = null;
  const seen: string[] = [];
  for (const fy of [0.5, 0.25, 0.75]) {
    for (const fx of [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9]) {
      const x = Math.round(box.x + box.w * fx);
      const y = Math.round(box.y + box.h * fy);
      const onMap = await page.evaluate(([px, py]) => !!document.elementFromPoint(px!, py!)?.closest('.village-map__canvas'), [x, y]);
      if (!onMap) continue;
      await page.mouse.move(x, y);
      await page.waitForTimeout(180);
      const hi = (await village(page)).highlight as string | null;
      seen.push(`${x},${y}:${hi}`);
      if (hi === null && !free) free = [x, y];
      if (hi === 'store' && !roof) roof = [x, y];
      if (free && roof) break;
    }
    if (free && roof) break;
  }
  await page.mouse.move(5, page.viewportSize()!.height - 5);
  console.log('[TC-108] probe', seen.join(' '));
  return { free, roof };
}
/** Drags the map until name `id`'s middle is at (tx, ty) ± 8 px (several small drags). */
async function moveName(page: Page, id: string, tx: number, ty: number) {
  const vp = page.viewportSize()!;
  for (let k = 0; k < 8; k++) {
    const b = (await label(page, id).boundingBox())!;
    const dx = tx - (b.x + b.width / 2);
    const dy = ty - (b.y + b.height / 2);
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    let cx = Math.max(-vp.width * 0.35, Math.min(vp.width * 0.35, dx));
    const cy = Math.max(-vp.height * 0.3, Math.min(vp.height * 0.3, dy));
    // QA 2026-12-08: a move of ≤ 10 px is a tap for the map (TAP_PX) — a short correction on a building's body opened it;
    // overshoot first so that every drag is a real drag, the next round comes back
    if (Math.hypot(cx, cy) < 16) cx -= 30 * Math.sign(cx || 1);
    // QA 2026-12-08: start the drag on bare map, never on a name (at 390 px the moved name itself came under the fixed
    // start point; pressing a name and releasing it is a tap on the name, which walks to the building and opens it)
    const [sx, sy] = await page.evaluate(([w, h]) => {
      for (const [fx, fy] of [[0.5, 0.55], [0.5, 0.7], [0.3, 0.6], [0.7, 0.6], [0.5, 0.4], [0.3, 0.75], [0.7, 0.75]]) {
        const x = Math.round(w! * fx!);
        const y = Math.round(h! * fy!);
        const el = document.elementFromPoint(x, y);
        if (el?.closest('.village-map__canvas')) return [x, y];
      }
      return [Math.round(w! / 2), Math.round(h! / 2 + 40)];
    }, [vp.width, vp.height]);
    await drag(page, sx, sy, cx, cy, 12);
    await page.waitForTimeout(400);
  }
}

for (const vp of [HD, PHONE]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:AC-4.11] TC-108 names under the top bar, over the round buttons or cut by the edge are hidden; focus shows them; 46 px touch areas (${tag})`, async ({ browser }) => {
    test.setTimeout(300_000);
    const { page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    const fold = page.getByRole('button', { name: 'Thu gọn' });
    if (await fold.isVisible().catch(() => false)) await fold.click();
    const bar = await page.evaluate(() => document.querySelector<HTMLElement>('.village-bar')!.getBoundingClientRect().bottom);
    // 1. "Cửa hàng" slid into the top bar band
    await moveName(page, 'store', vp.width / 2, bar - 20);
    await page.waitForTimeout(600);
    const s1 = await nameState(page, 'store');
    console.log(`[TC-108] ${tag} step 1`, JSON.stringify(s1), 'bar', bar);
    expect(s1.under).toBe(true);
    expect(s1.opacity).toBe(0);
    expect(s1.pe).toBe('none');
    const b1 = await visibleBoxes(page);
    expect(pushedByHidden(b1), 'no name pushed up by the hidden one').toEqual([]);
    // a point of the hidden name's box with no building body behind it: nothing is selected, the chibi walks to that point
    const first = await probeBox(page, s1);
    expect(first.free, "a point of the hidden name's box with no building behind it").not.toBeNull();
    await page.mouse.click(first.free![0], first.free![1]);
    await page.waitForTimeout(300);
    const v1 = await village(page);
    console.log(`[TC-108] ${tag} free tap`, JSON.stringify({ pending: v1.pending, goal: v1.goal, walking: v1.player?.walking }));
    expect(v1.pending, 'the hidden name selects nothing').not.toBe('store');
    expect(v1.goal !== null || v1.player?.walking === true, 'the chibi walks to the tapped point').toBe(true);
    await page.waitForTimeout(2500);
    await expect(page).toHaveURL(/\/giai-tri$/);
    expect((await village(page)).pending).not.toBe('store');
    await evidence(page, 'TC-108', `${tag}-bar`);
    await expect.poll(async () => (await village(page)).player.walking, { timeout: 40_000 }).toBe(false);
    // a point of the same box that lies on the "Cửa hàng" roof: acts as a tap on the building's body (AC-4.11)
    await moveName(page, 'store', vp.width / 2, bar - 20);
    await page.waitForTimeout(600);
    const s1b = await nameState(page, 'store');
    expect(s1b.under).toBe(true);
    expect(s1b.pe).toBe('none');
    const second = await probeBox(page, s1b);
    expect(second.roof, 'a point of the hidden name box on the "Cửa hàng" roof').not.toBeNull();
    await page.mouse.click(second.roof![0], second.roof![1]);
    await expect.poll(async () => (await village(page).catch(() => ({ pending: 'gone' }))).pending, { timeout: 3000 }).toMatch(/^(store|gone)$/);
    await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 60_000 });
    await evidence(page, 'TC-108', `${tag}-roof-s24`);
    await clickAt(page, page.getByRole('button', { name: 'Quay lại' }).first());
    await expect(page).toHaveURL(/\/giai-tri$/, { timeout: 30_000 });
    await waitScene(page);
    await dismissMapBoxes(page);
    // 2a. a name over the round-button column at the bottom right
    const col = (await page.getByRole('button', { name: 'Thu nhỏ' }).boundingBox())!;
    await moveName(page, 'store', col.x + col.width / 2, col.y + col.height / 2);
    await page.waitForTimeout(600);
    const s2 = await nameState(page, 'store');
    console.log(`[TC-108] ${tag} step 2 (buttons)`, JSON.stringify(s2));
    expect(s2.under).toBe(true);
    expect(s2.opacity).toBe(0);
    expect(s2.pe).toBe('none');
    expect(pushedByHidden(await visibleBoxes(page))).toEqual([]);
    // 2b. a name cut by the left edge
    await moveName(page, 'store', 4, vp.height / 2 + 40);
    await page.waitForTimeout(600);
    const s3 = await nameState(page, 'store');
    console.log(`[TC-108] ${tag} step 2 (left edge)`, JSON.stringify(s3));
    expect(s3.x).toBeLessThan(0);
    expect(s3.under).toBe(true);
    expect(s3.opacity).toBe(0);
    const b3 = await visibleBoxes(page);
    console.log(`[TC-108] ${tag} step 2 (left edge) boxes`, JSON.stringify(b3.map((b) => [b.id, Math.round(b.x), Math.round(b.y), Math.round(b.w), b.lift, b.under])));
    expect(pushedByHidden(b3)).toEqual([]);
    // 3. well inside the map: shown again
    await moveName(page, 'store', vp.width / 2, vp.height / 2);
    await page.waitForTimeout(600);
    const s4 = await nameState(page, 'store');
    expect(s4.under).toBe(false);
    expect(s4.opacity).toBe(1);
    expect(s4.pe).not.toBe('none');
    // 4. into the bar band again, then Tab to its item
    await moveName(page, 'store', vp.width / 2, bar - 20);
    await page.waitForTimeout(600);
    expect((await nameState(page, 'store')).under).toBe(true);
    await page.mouse.move(5, vp.height - 5);
    await page.locator('.village-label[data-item="runner"]').focus();
    let focused = false;
    for (let k = 0; k < 40 && !focused; k++) {
      await page.keyboard.press('Tab');
      focused = await label(page, 'store').evaluate((el) => el === document.activeElement);
    }
    expect(focused, 'Tab reaches the "Cửa hàng" name').toBe(true);
    await page.waitForTimeout(1200);
    const s5 = await nameState(page, 'store');
    console.log(`[TC-108] ${tag} step 4`, JSON.stringify(s5));
    expect(s5.opacity, 'shown while focused').toBe(1);
    const d = (await village(page)).doors.store as number[];
    expect(s5.y, 'the map moved: the name below the bar').toBeGreaterThanOrEqual(bar - 2);
    expect(d[3]!, 'the door inside the map').toBeLessThan(vp.height);
    await evidence(page, 'TC-108', `${tag}-focus`);
    // 5. the touch area of every visible name
    const hits = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.village-label[data-item]')]
        .filter((el) => !el.hasAttribute('data-under-bar') && getComputedStyle(el).visibility !== 'hidden')
        .map((el) => { const r = el.getBoundingClientRect(); return { id: el.dataset.item, w: Math.round(r.width), h: Math.round(r.height) }; }),
    );
    console.log(`[TC-108] ${tag} touch areas`, JSON.stringify(hits));
    expect(hits.length).toBeGreaterThan(0);
    for (const h of hits) {
      expect(h.h, `${h.id} height`).toBe(46);
      expect(h.w, `${h.id} width`).toBeGreaterThanOrEqual(44);
    }
  });
}
