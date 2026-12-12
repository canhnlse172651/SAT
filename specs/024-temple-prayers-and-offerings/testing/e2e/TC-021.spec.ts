import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { CUSHIONS, HD, POINTS, TEMPLE, closeOpened, evidence, inHall, judged, near, newHv, openTemple, tapWorld, temple, toScreen, waitYou } from './helpers';

test.afterEach(closeOpened);

/** Samples the chibi's position every 100 ms until it stops (six equal samples after moving). */
async function track(page: Page, ms = 15_000) {
  const pts: { x: number; z: number }[] = [];
  const t0 = Date.now();
  let still = 0;
  while (Date.now() - t0 < ms) {
    const s = await temple(page);
    if (s.you) pts.push({ x: s.you.x, z: s.you.z });
    const n = pts.length;
    if (n > 3 && pts[n - 1]!.x === pts[n - 2]!.x && pts[n - 1]!.z === pts[n - 2]!.z) {
      if (++still >= 6) break;
    } else still = 0;
    await page.waitForTimeout(100);
  }
  return pts;
}
const X = POINTS.hallIn.x;
/** packages/shared temple.ts: the altar platform with the statue and the merit box. */
const inAltar = (p: { x: number; z: number }) => p.x > X - 3.6 && p.x < X + 3.6 && p.z < -3.6;
const inMeritBox = (p: { x: number; z: number }) => Math.abs(p.x - X) < 0.6 && Math.abs(p.z - POINTS.meritBox.z) < 0.3;
const throughCushion = (p: { x: number; z: number }) => CUSHIONS.some((c) => Math.hypot(c.x - p.x, c.z - p.z) < 0.3);

// V26-101 (2026-12-08): walking happens in the hall (no courtyard); tapping the hall door = tapping an obstacle.
test('[024:AC-4.2] TC-021 standing in the hall: walks around the cushions, never through the statue / altar; the door keeps the HV inside', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openTemple(page);
  await inHall(page);
  // 1. Chạm một điểm sàn ở phía bên kia các hàng bồ đoàn (the straight line from the door runs through a cushion of the back row;
  //    the point is ~2 m left of the statue so the walk of step 2 — and its target marker — can be seen)
  const goal = { x: CUSHIONS[1]!.x, z: -2.4 };
  const q = await tapWorld(page, goal);
  await page.waitForTimeout(150);
  await evidence(page, 'TC-021', '1-marker', { x: q.x - 70, y: q.y - 70, width: 140, height: 140 });
  const a = await track(page);
  const endA = a[a.length - 1]!;
  await evidence(page, 'TC-021', '1-end');
  // 2. Chạm tượng Phật (its chest, ~2.2 m above the floor)
  const statue = await toScreen(page, POINTS.buddha, 2.2);
  await page.mouse.click(statue.x, statue.y);
  await page.waitForTimeout(150);
  await evidence(page, 'TC-021', '2-marker');
  const b = await track(page);
  const endB = b[b.length - 1]!;
  await evidence(page, 'TC-021', '2-end');
  // 3. Chạm cửa chánh điện (behind the chibi at the opening: the door in the front wall, ~1 m up)
  const url = page.url();
  const door = await toScreen(page, { x: X, z: 7 }, 1);
  await page.mouse.click(door.x, door.y);
  await page.waitForTimeout(150);
  await evidence(page, 'TC-021', '3-marker');
  const c = await track(page, 20_000);
  const endC = c[c.length - 1]!;
  await page.waitForTimeout(1200);
  const st = await temple(page);
  await evidence(page, 'TC-021', '3-end');
  console.log(JSON.stringify({ endA, endB, endC, area: st.area, url: page.url() }));
  // step 1: the target reached, around the cushions and obstacles
  expect.soft(near(endA, goal, 0.4), `step 1 ended at ${JSON.stringify(endA)}`).toBe(true);
  expect.soft(a.some(throughCushion), 'step 1 never through a cushion').toBe(false);
  expect.soft(a.some((p) => inAltar(p) || inMeritBox(p)), 'step 1 never through the altar / merit box').toBe(false);
  // step 2: the floor point nearest the statue, never through the statue / altar
  expect.soft(b.some((p) => inAltar(p) || inMeritBox(p)), 'step 2 never on / through the altar').toBe(false);
  expect.soft(endB.z, 'step 2 stops on the floor in front of the altar').toBeGreaterThan(-3.6);
  expect.soft(endB.z, 'step 2 stops near the statue (in front of the altar)').toBeLessThan(-2.2);
  expect.soft(Math.abs(endB.x - X), 'step 2 in front of the statue').toBeLessThan(1.6);
  // step 3: the floor point nearest the door, just inside the hall — nothing opens, no dimming, still "hall"
  expect.soft(endC.z, 'step 3 at the door, inside').toBeGreaterThan(5.8);
  expect.soft(endC.z, 'step 3 inside the hall').toBeLessThanOrEqual(7);
  expect.soft(Math.abs(endC.x - X), 'step 3 at the door').toBeLessThan(1);
  expect.soft(st.area).toBe('hall');
  expect.soft(page.url()).toBe(url);
  expect.soft(url.endsWith(TEMPLE)).toBe(true);
  expect.soft(await page.getByRole('dialog').count()).toBe(0);
  expect.soft(await page.locator('.temple-veil').count()).toBe(0);
  await expect(page.locator('.temple-bar__area')).toHaveText('Chánh điện');
  await waitYou(page, (s) => s.area === 'hall');
  // QA run 2026-12-08-1457, screenshots TC-021-1-marker, -2-marker, -3-marker
  judged('TC-021', { 'a target marker on the tapped floor point (step 1) and at the floor point nearest the statue / the door (steps 2, 3)': true });
});
