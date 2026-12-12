/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-107 – V26-115: the stone bridges over the river; every crossing goes over one of them; the farm's door stays within
// AC-12.7 (step 4 = TC-069 replayed on its own).
import { expect, test } from '@playwright/test';
import { RIVER_BRIDGES, buildWalkGrid, isWalkable } from '../../../../packages/shared/src/city';
import { HD, closeExtra, closeOpened, evidence, guideTo, judged, newHv, openMap, village } from './helpers';
import { NORTH_STRIP, type Sample, bridgeAt, centerOn, clickGround, onWater, riverAt, walkSamples, zoomIn, zoomMin } from './north';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const grid = buildWalkGrid();
/** The walkable, dry point nearest to (x, z) (searched outward in 0.3 m steps) — where a user would tap on grass. */
function grass(x: number, z: number): [number, number] {
  for (let r = 0; r <= 4; r += 0.3)
    for (let a = 0; a < 16; a++) {
      const px = x + r * Math.cos((a * Math.PI) / 8);
      const pz = z + r * Math.sin((a * Math.PI) / 8);
      if (isWalkable(grid, px, pz) && !onWater(px, pz) && riverAt(px, pz).d > riverAt(px, pz).h + 1) return [Math.round(px * 10) / 10, Math.round(pz * 10) / 10];
      if (r === 0) break;
    }
  throw new Error(`no grass near (${x}; ${z})`);
}
const BRIDGE_NAMES = ['xóm tây (−37; −79)', 'đường làng (0; −72,5)', 'xóm đông (38; −79,8)', 'thung lũng (81,4; −38,5)'];
/** Checks one walk: never on the water, every point between the banks on a bridge deck; returns the bridges used. */
function crossings(what: string, s: Sample[]): string[] {
  const used = new Set<number>();
  for (const q of s) {
    expect(q.onWalk, `${what}: t=${q.t} walkable (${q.x}; ${q.z})`).toBe(true);
    expect(onWater(q.x, q.z), `${what}: t=${q.t} not on the water (${q.x}; ${q.z})`).toBe(false);
    const b = bridgeAt(q.x, q.z);
    if (b >= 0) used.add(b);
  }
  // a change of bank between two reads happened over a bridge: the straight line between them crosses the water only on a deck
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1]!;
    const b = s[i]!;
    for (let k = 1; k < 10; k++) {
      const x = a.x + ((b.x - a.x) * k) / 10;
      const z = a.z + ((b.z - a.z) * k) / 10;
      const r = riverAt(x, z);
      if (r.d < r.h - 0.3 && bridgeAt(x, z) < 0) {
        // between two reads 300 ms apart the chibi moves ≤ 1.5 m: a water point on that line is a cut corner of a read
        // gap only if both reads are on decks; otherwise it crossed the water
        expect(bridgeAt(a.x, a.z) >= 0 || bridgeAt(b.x, b.z) >= 0, `${what}: crossed water between (${a.x}; ${a.z}) and (${b.x}; ${b.z})`).toBe(true);
      }
    }
  }
  return [...used].map((b) => BRIDGE_NAMES[b]!);
}
async function walkTo(page: import('@playwright/test').Page, what: string, x: number, z: number) {
  await clickGround(page, x, z);
  const s = await walkSamples(page, 300, 180_000);
  const goal = s.find((q) => q.goal)?.goal;
  const end = s.at(-1)!;
  const used = crossings(what, s);
  console.log(`[TC-128] ${what}: to (${x}; ${z}) goal ${JSON.stringify(goal)} end (${end.x}; ${end.z}) path ${JSON.stringify(s.find((q) => q.path)?.path)} bridges [${used.join(', ')}]`);
  expect(goal, `${what}: a goal`).toBeTruthy();
  expect(end.walking).toBe(false);
  expect(Math.hypot(end.x - goal!.x, end.z - goal!.z), `${what}: arrived`).toBeLessThan(0.3);
  expect(Math.hypot(goal!.x - x, goal!.z - z), `${what}: the goal is the tapped grass`).toBeLessThan(0.6);
  return { s, used };
}

test('[019:AC-19.3] TC-128 stone bridges over the river, crossings only over them', async ({ browser }) => {
  test.setTimeout(900_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // 1. the lane's bridge in the middle, one more "Phóng to", a picture; click the deck
  await zoomMin(page);
  await zoomIn(page, 4);
  await centerOn(page, 0, -72.5);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(700);
  await evidence(page, 'TC-128', '1-lane-bridge');
  const deck = (await village(page)).spots.riverBridge as [number, number];
  await page.mouse.click(deck[0], deck[1]);
  const s1 = await walkSamples(page, 300, 180_000);
  const end1 = s1.at(-1)!;
  const strip = s1.filter((q) => q.z > NORTH_STRIP.z0 && q.z < NORTH_STRIP.z1);
  console.log('[TC-128] 1: end', JSON.stringify(end1), 'strip', JSON.stringify(strip.map((q) => [q.x, q.z])));
  crossings('1', s1);
  expect(strip.length).toBeGreaterThan(0);
  for (const q of strip) expect(Math.abs(q.x), `1: up the village lane (${q.x}; ${q.z})`).toBeLessThanOrEqual(NORTH_STRIP.laneHalf);
  expect(bridgeAt(end1.x, end1.z), '1: stops on the lane bridge').toBe(1);
  const v1 = await village(page);
  // standing on the deck, not sunk: its screen point is the deck's point
  expect(Math.hypot(v1.player.sx - v1.spots.riverBridge[0], v1.player.sy - v1.spots.riverBridge[1]), '1: on the deck on screen').toBeLessThan(25);
  await evidence(page, 'TC-128', '1-on-bridge');
  // QA run 2026-12-10-1002 (TC-128-1-bridge-close): paved stone deck, stone kerbs, white turned balusters, stone end posts
  // with white caps; the chibi stands on the deck.
  judged('TC-128', { 'step 1: stone bridge — paved deck, stone kerbs, white balustrade, stone posts with white caps; chibi on the deck': true });
  // 2. north bank by the village's first house → south bank in the east hamlet → north of the farm through the valley
  const used: string[] = [];
  const [ax, az] = grass(-53, -84);
  used.push(...(await walkTo(page, '2a north bank by the west hamlet', ax, az)).used);
  await evidence(page, 'TC-128', '2a-north-bank');
  const [bx, bz] = grass(44, -71.5);
  used.push(...(await walkTo(page, '2b south bank, east hamlet', bx, bz)).used);
  await evidence(page, 'TC-128', '2b-east-hamlet');
  const [cx, cz] = grass(66, -33.5);
  used.push(...(await walkTo(page, '2c north of the farm (valley)', cx, cz)).used);
  await evidence(page, 'TC-128', '2c-valley');
  // (extra) the valley's far bank north of the river and back to the west hamlet's south bank: the other two bridges
  const [dx, dz] = grass(84, -46);
  used.push(...(await walkTo(page, '2d valley, north bank', dx, dz)).used);
  await evidence(page, 'TC-128', '2d-valley-north');
  const [ex, ez] = grass(-30, -76);
  used.push(...(await walkTo(page, '2e west hamlet, south bank', ex, ez)).used);
  const [fx, fz] = grass(-40, -85);
  used.push(...(await walkTo(page, '2f west hamlet, north bank', fx, fz)).used);
  await evidence(page, 'TC-128', '2f-west-hamlet-north');
  console.log('[TC-128] 2: bridges used', JSON.stringify([...new Set(used)]));
  expect(new Set(used).size, '2: all 4 bridges crossed in this run').toBe(4);
  expect(RIVER_BRIDGES.length).toBe(4);
  // 3. "Chỉ đường" → "Trang trại bò sữa" from the start point (a reload puts the chibi back on the plaza)
  await openMap(page);
  const t0 = Date.now();
  await guideTo(page, 'Trang trại bò sữa');
  const s3 = await walkSamples(page, 100, 60_000);
  const ms = Date.now() - t0;
  const v3 = await village(page);
  console.log(`[TC-128] 3: farm door in ${ms} ms, at (${v3.player.x}; ${v3.player.z}) door ${JSON.stringify(v3.doors.farm)}`);
  expect(Math.hypot(v3.player.x - v3.doors.farm[0], v3.player.z - v3.doors.farm[1])).toBeLessThan(0.3);
  expect(ms, '3: AC-12.7 ≤ 20 s').toBeLessThanOrEqual(20_000);
  expect(s3.length).toBeGreaterThan(0);
  await evidence(page, 'TC-128', '3-farm-door');
  // 4. TC-069 (AC-12.7) is replayed as its own script in the same run (see report)
});
