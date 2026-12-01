import { expect, test } from '@playwright/test';
import { HD, POINTS, closeOpened, evidence, judged, near, newHv, openTemple, tapWorld, temple, waitYou } from './helpers';
import type { Page } from '@playwright/test';

test.afterEach(closeOpened);

/** Samples the chibi's position every 100 ms until it stops (two equal samples after moving). */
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
/** The censer's blocker (packages/shared temple.ts: a 0.75 m half-size box at the censer). */
const inCenser = (p: { x: number; z: number }) => Math.abs(p.x - POINTS.censer.x) < 0.75 && Math.abs(p.z - POINTS.censer.z) < 0.75;

test('[024:AC-4.2] TC-021 tapping the court walks around the censer; tapping the censer goes to the nearest court point', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openTemple(page);
  await page.waitForTimeout(1000);
  // 1. Chạm một điểm của sân — first an open point (the target marker in plain view) …
  const open = { x: -4.2, z: 2.6 };
  const q = await tapWorld(page, open);
  await page.waitForTimeout(200);
  await evidence(page, 'TC-021', 'marker', { x: q.x - 60, y: q.y - 60, width: 120, height: 120 });
  await waitYou(page, (s) => near(s.you, open, 0.35));
  judged('TC-021', { 'a target marker on the tapped point': true });
  await tapWorld(page, POINTS.gate);
  await waitYou(page, (s) => near(s.you, POINTS.gate, 0.4));
  // … then right behind the censer, so the straight line runs through it
  const goal = { x: 0, z: -0.3 };
  await tapWorld(page, goal);
  await page.waitForTimeout(250);
  await evidence(page, 'TC-021', 1);
  const a = await track(page);
  const endA = a[a.length - 1]!;
  expect(near(endA, goal, 0.35), `ended at ${JSON.stringify(endA)}`).toBe(true);
  expect(a.some(inCenser), 'never through the censer').toBe(false);
  expect(a.some((p) => Math.abs(p.x) > 0.6), 'went around the censer').toBe(true);
  await evidence(page, 'TC-021', 2);
  // back near the gate
  await tapWorld(page, POINTS.gate);
  await waitYou(page, (s) => near(s.you, POINTS.gate, 0.4));
  // 2. Chạm lư hương (its bowl, ~1 m above the ground)
  await tapWorld(page, POINTS.censer);
  await page.waitForTimeout(250);
  await evidence(page, 'TC-021', 3);
  const b = await track(page);
  const endB = b[b.length - 1]!;
  console.log('censer tap → end', JSON.stringify(endB));
  expect(b.some(inCenser), 'never through the censer').toBe(false);
  expect(Math.hypot(endB.x - POINTS.censer.x, endB.z - POINTS.censer.z)).toBeLessThan(1.6);
  expect((await temple(page)).area).toBe('court');
  await evidence(page, 'TC-021', 4);
});
