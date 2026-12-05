/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { HD, PHONE, clickAt, closeExtra, closeOpened, evidence, newHv, openMap, track, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** A map point (canvas on top) about 40 px inside the left edge, or the right edge. */
async function edgePoint(page: Page, vp: { width: number; height: number }, side: 'left' | 'right'): Promise<[number, number]> {
  const x = side === 'left' ? 40 : vp.width - 40;
  for (const f of [0.5, 0.42, 0.58, 0.35, 0.65]) {
    const y = Math.round(vp.height * f);
    const top = await page.evaluate(([px, py]) => document.elementFromPoint(px!, py!)?.tagName, [x, y]);
    if (top === 'CANVAS') return [x, y];
  }
  throw new Error('no free edge point');
}
function checkFollow(t: any[], vp: { width: number; height: number }, z: number, what: string) {
  const walking = t.filter((s) => s.player.walking);
  expect(walking.length, `${what}: walked`).toBeGreaterThan(3);
  let moved = false;
  for (const s of walking) {
    expect(s.zoom, `${what}: zoom kept`).toBe(z);
    const atEdge = s.target[0] <= s.map[0] + 0.01 || s.target[0] >= s.map[1] - 0.01 || s.target[1] <= s.map[2] + 0.01 || s.target[1] >= s.map[3] - 0.01;
    if (atEdge) continue;
    expect(s.player.sx, `${what}: ≥ 20 % from the left`).toBeGreaterThanOrEqual(0.2 * vp.width - 1);
    expect(s.player.sx, `${what}: ≥ 20 % from the right`).toBeLessThanOrEqual(0.8 * vp.width + 1);
    expect(s.player.sy, `${what}: ≥ 20 % from the top`).toBeGreaterThanOrEqual(0.2 * vp.height - 1);
    expect(s.player.sy, `${what}: ≥ 20 % from the bottom`).toBeLessThanOrEqual(0.8 * vp.height + 1);
  }
  for (let i = 1; i < walking.length; i++) if (walking[i].target[0] !== walking[0].target[0] || walking[i].target[1] !== walking[0].target[1]) moved = true;
  expect(moved, `${what}: the view moved with the chibi`).toBe(true);
}

for (const vp of [PHONE, HD]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:AC-13.1] TC-073 the camera follows the walking chibi, keeping it ≥ 20 % from every edge (${tag})`, async ({ browser }) => {
    test.setTimeout(420000);
    const { page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    const z0 = (await village(page)).zoom;
    expect(z0).toBeCloseTo(0.5, 2);
    // 1 – 2.
    let [x, y] = await edgePoint(page, vp, 'left');
    await page.mouse.click(x, y);
    let t = await track(page, 100, 60_000);
    console.log(`[TC-073] ${tag} 50 %: ${t.length} samples`);
    checkFollow(t, vp, z0, '50 %');
    // 3. largest zoom
    for (let k = 0; k < 20 && (await village(page)).zoom < 1; k++) { await clickAt(page, page.getByRole('button', { name: 'Phóng to' })); await page.waitForTimeout(200); }
    const z1 = (await village(page)).zoom;
    expect(z1).toBe(1);
    [x, y] = await edgePoint(page, vp, 'right');
    await page.mouse.click(x, y);
    t = await track(page, 100, 60_000);
    console.log(`[TC-073] ${tag} 100 %: ${t.length} samples`);
    checkFollow(t, vp, z1, '100 %');
    // 4. smallest zoom: the view stands still
    for (let k = 0; k < 20 && (await village(page)).zoom > 0; k++) { await clickAt(page, page.getByRole('button', { name: 'Thu nhỏ' })); await page.waitForTimeout(200); }
    expect((await village(page)).zoom).toBe(0);
    const tg = (await village(page)).target;
    // a far point: the published spot farthest (on screen) from the chibi, with the canvas on top
    const v = await village(page);
    let p: [number, number] | null = null;
    let best = 0;
    for (const k of ['plaza', 'farSidewalk', 'court', 'lawn', 'bridge', 'yard']) {
      const q = v.spots[k] as [number, number];
      const top = await page.evaluate(([px, py]) => document.elementFromPoint(px!, py!)?.tagName, q);
      const d = Math.hypot(q[0] - v.player.sx, q[1] - v.player.sy);
      if (top === 'CANVAS' && d > best) { best = d; p = q; }
    }
    console.log(`[TC-073] ${tag} zoom 0: tap ${JSON.stringify(p)} (${best.toFixed(0)} px from the chibi)`);
    expect(p).not.toBeNull();
    await page.mouse.click(p![0], p![1]);
    t = await track(page, 100, 60_000);
    expect(t.filter((s) => s.player.walking).length, '0 %: walked').toBeGreaterThan(2);
    for (const s of t) expect(s.target, '0 %: the view does not move').toEqual(tg);
    await evidence(page, 'TC-073', `${tag}-zoom0`);
  });
}
