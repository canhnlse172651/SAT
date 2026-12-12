/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { AIRSIDE, APRON, BARRIER, CAR_PARK, CROSSING, OUT_ROAD, OUT_ROAD_X, PLATFORM, RUNWAY, TAXIWAY, TRACKS, TRACK_XS, TRAIN, buildWalkGrid, isWalkable, nearestWalkable } from '../../../../packages/shared/src/city';
import { DESKTOP, MAP, centreOn, closeOpened, evidence, openMap3d, overBuilding, seedHv, tapGround, village, villageNow, waitStill, zoomTo } from './helpers';

test.afterEach(closeOpened);

const grid = buildWalkGrid();
type R = { x0: number; x1: number; z0: number; z1: number };
const inR = (r: R, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
const mid = (r: R) => ({ x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 });

/** Taps (x, z) and follows the walk: every position, the marker. */
async function tapAndWalk(page: Page, x: number, z: number) {
  await zoomTo(page, 0.5);
  await centreOn(page, x, z);
  await tapGround(page, x, z);
  await page.waitForTimeout(250);
  const goal = (await village(page)).goal;
  const seen: { x: number; z: number }[] = [];
  for (let i = 0; i < 400; i++) {
    const v = await villageNow(page);
    // the map is gone: the tap hit a building (part) and S31 opened — a failure, not a hang
    if (!v) throw new Error(`tap at ${x},${z} left the map: ${page.url()}`);
    seen.push({ x: v.player.x, z: v.player.z });
    if (!v.player.walking && !v.goal && i > 2) break;
    await page.waitForTimeout(80);
  }
  await waitStill(page);
  const end = (await village(page)).player;
  return { goal, seen, end };
}

test('[022:AC-23.4] TC-158 outskirts: walkable ground reached exactly; obstacles give the nearest walkable point, never standing on runway / taxiway / apron / tracks; tracks crossed only at the crossing', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  // walk out: "Chỉ đường" → "Giao tiếp" → "Sân bay"
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
  await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: 'Sân bay' }).click();
  await page.waitForTimeout(500);
  await waitStill(page, 60_000);
  const v0 = await village(page);
  const da = v0.doors.airport;
  const ds = v0.doors.station;
  // 1. walkable: an outskirts lawn, the two forecourts, the level crossing, the road through the strip — at each place the
  //    first point that is walkable ground and not drawn under a building (a tap there would be a tap on the building)
  const pickFree = async (cands: { x: number; z: number }[]) => {
    for (const p of cands) {
      if (!isWalkable(grid, p.x, p.z)) continue;
      await zoomTo(page, 0.5);
      await centreOn(page, p.x, p.z);
      if (!(await overBuilding(page, p.x, p.z))) return p;
    }
    return null;
  };
  const around = (x: number, z: number) => [0, 1.5, -1.5, 3, -3].flatMap((dx) => [1.2, 2.4, 0.6].map((dz) => ({ x: x + dx, z: z + dz })));
  const walk1: [string, { x: number; z: number }[]][] = [
    ['lawn', [{ x: -15, z: OUT_ROAD.z1 + 6 }, { x: -12, z: OUT_ROAD.z1 + 8 }, { x: -5, z: OUT_ROAD.z1 + 4 }, { x: -18, z: OUT_ROAD.z1 + 10 }]],
    ['terminal forecourt', around(da[0], da[1])],
    ['station forecourt', around(ds[0], ds[1])],
    ['crossing', [mid(CROSSING), { x: mid(CROSSING).x + 0.8, z: mid(CROSSING).z }]],
    ['road through the strip', [{ x: OUT_ROAD_X, z: (BARRIER.z0 + BARRIER.z1) / 2 }, { x: OUT_ROAD_X, z: BARRIER.z0 + 1.5 }]],
  ];
  const bad: string[] = [];
  for (const [tag, cands] of walk1) {
    const p = await pickFree(cands);
    if (!p) {
      bad.push(`1 ${tag}: no free walkable point found`);
      continue;
    }
    const r = await tapAndWalk(page, p.x, p.z);
    await expect(page).toHaveURL(new RegExp(`${MAP}$`));
    const d = Math.hypot(r.end.x - p.x, r.end.z - p.z);
    console.log('[TC-158] 1', tag, JSON.stringify(p), '→', JSON.stringify(r.end), d.toFixed(2));
    if (d > 0.6) bad.push(`1 ${tag}: ended ${d.toFixed(2)} from the tap`);
  }
  await evidence(page, 'TC-158', 1);
  // 2. obstacles
  // the platform, the planes and the train are parts of "Ga tàu" / "Sân bay": a tap on them = a tap on the building
  // (AC-23.8 / AC-2.3, verified in TC-147 and TC-163) — not ground taps
  void PLATFORM;
  void TRAIN;
  const walk2: [string, number, number][] = [
    ['runway', 20, mid(RUNWAY).z],
    ['taxiway', mid(TAXIWAY).x, mid(TAXIWAY).z],
    ['apron', 24, mid(APRON).z],
    // an empty stretch of the tracks: south of the platform and the parked train (the 2026-12-08 tap at the platform's
    // middle hit the train, a part of "Ga tàu" — AC-23.8): the west rail, past the train's end (z 79.7) and the platform
    ['tracks', TRACK_XS[0], 84],
    ['fence', AIRSIDE.x0, mid(AIRSIDE).z],
    ['strip forest', 10, (BARRIER.z0 + BARRIER.z1) / 2],
  ];
  const forbidden: R[] = [RUNWAY, TAXIWAY, APRON];
  for (const [tag, x, z] of walk2) {
    const r = await tapAndWalk(page, x, z);
    const n = nearestWalkable(grid, x, z);
    const off = r.goal ? Math.hypot(r.goal.x - n.x, r.goal.z - n.z) : Infinity;
    console.log('[TC-158] 2', tag, JSON.stringify({ x, z }), 'goal', JSON.stringify(r.goal), 'nearest', JSON.stringify(n), 'end', JSON.stringify(r.end));
    if (!r.goal) bad.push(`2 ${tag}: no marker`);
    else if (off > 1.5) bad.push(`2 ${tag}: marker ${off.toFixed(2)} from the nearest walkable point`);
    for (const p of r.seen) {
      if (forbidden.some((f) => inR(f, p.x, p.z))) bad.push(`2 ${tag}: stood on the airside at ${p.x},${p.z}`);
      if (inR(TRACKS, p.x, p.z) && !inR(CROSSING, p.x, p.z)) bad.push(`2 ${tag}: stood on the tracks at ${p.x},${p.z}`);
    }
  }
  await evidence(page, 'TC-158', 2);
  // 3. "Chỉ đường" → "Ga tàu", then the car park beyond the tracks
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
  await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: 'Ga tàu' }).click();
  await page.waitForTimeout(500);
  await waitStill(page, 60_000);
  const cp = mid(CAR_PARK);
  const r3 = await tapAndWalk(page, cp.x, cp.z);
  const across = r3.seen.filter((p) => p.x >= TRACKS.x0 && p.x <= TRACKS.x1);
  console.log('[TC-158] 3 across the tracks', JSON.stringify(across.slice(0, 5)), 'end', JSON.stringify(r3.end));
  expect(across.length, 'the walk crossed the tracks').toBeGreaterThan(0);
  for (const p of across) if (!(p.z >= CROSSING.z0 - 0.05 && p.z <= CROSSING.z1 + 0.05)) bad.push(`3 crossed the tracks at z ${p.z}`);
  expect(Math.hypot(r3.end.x - cp.x, r3.end.z - cp.z)).toBeLessThan(0.6);
  await evidence(page, 'TC-158', 3);
  console.log('[TC-158] problems', JSON.stringify(bad));
  expect(bad).toEqual([]);
});
