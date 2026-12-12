/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { CORE, LOT_COURT, LOT_GATE, MEADOW, TOWN, TOWN_BLOCKS, buildWalkGrid, isWalkable } from '../../../../packages/shared/src/city';
import { HD, closeExtra, closeOpened, evidence, guideTo, newHv, openMap, spotInView, track, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** The back-yard point S26 publishes as `spots.yard` (same rule as the scene: first walkable point of a core house block). */
function yardPoint() {
  const g = buildWalkGrid();
  for (const b of TOWN_BLOCKS) {
    if (b.kind !== 'houses' || b.r.x1 > CORE.x1 || b.r.x0 < CORE.x0) continue;
    if (b.r.z1 > CORE.z1 || b.r.z0 < CORE.z0) continue;
    const z = (b.r.z0 + b.r.z1) / 2;
    for (let x = b.r.x0 + 2.4; x < b.r.x1 - 2.4; x += 0.2) if (isWalkable(g, x, z)) return { x, z };
  }
  throw new Error('no yard');
}

async function walkTo(page: Page, tap: () => Promise<void>, what: string, max = 90_000) {
  await tap();
  const t = await track(page, 100, max);
  const walked = t.filter((s) => s.player.walking);
  expect(walked.length, `${what}: the chibi walked`).toBeGreaterThan(2);
  for (const s of t) expect(s.player.onWalk, `${what}: on the walkable surface at (${s.player.x}, ${s.player.z})`).toBe(true);
  const p = t.find((s) => s.path)?.path;
  if (p) expect(p.length, `${what}: path ≤ 1.2 × the shortest`).toBeLessThanOrEqual(1.2 * p.grid + 0.01);
  console.log(`[TC-066] ${what}: ${t.length} samples, path ${JSON.stringify(p)}, end (${t.at(-1)!.player.x}, ${t.at(-1)!.player.z})`);
  return t;
}

test('[019:AC-12.4] TC-066 the chibi walks only on the walkable surface, to the tapped point, by a short path', async ({ browser }) => {
  test.setTimeout(900000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // 1. the far sidewalk across the fountain
  await walkTo(page, async () => { const s = await spotInView(page, 'farSidewalk'); await page.mouse.click(s[0], s[1]); }, '1 far sidewalk');
  // 2. a sidewalk / yard behind a row of houses
  await walkTo(page, async () => { const s = await spotInView(page, 'yard'); await page.mouse.click(s[0], s[1]); }, '2 behind a row of houses');
  // 3. the bridge, then the game lot's court behind the carousel (through the arched gate)
  await walkTo(page, async () => { const s = await spotInView(page, 'bridge'); await page.mouse.click(s[0], s[1]); }, '3 bridge');
  const lot = await walkTo(page, async () => { const s = await spotInView(page, 'court'); await page.mouse.click(s[0], s[1]); }, '3 court');
  const firstIn = lot.find((s) => s.player.x > LOT_COURT.x0 && s.player.x < LOT_COURT.x1 && s.player.z < LOT_GATE.z - 0.3);
  expect(firstIn, 'entered the lot').toBeTruthy();
  expect(Math.abs(firstIn.player.x - LOT_GATE.x), 'entered the lot through the arched gate').toBeLessThanOrEqual(LOT_GATE.half + 0.3);
  // 4. the park lawn, a back yard: the goal = the tapped point
  await walkTo(page, async () => { const s = await spotInView(page, 'lawn'); await page.mouse.click(s[0], s[1]); }, '4 lawn');
  let v = await village(page);
  expect(Math.hypot(v.player.x - 3.5, v.player.z - 2.0), '4: at the tapped lawn point').toBeLessThanOrEqual(0.3);
  const y = yardPoint();
  await walkTo(page, async () => { const s = await spotInView(page, 'yard'); await page.mouse.click(s[0], s[1]); }, '4 yard');
  v = await village(page);
  expect(Math.hypot(v.player.x - y.x, v.player.z - y.z), '4: at the tapped yard point').toBeLessThanOrEqual(0.3);
  // 5. drag to the forest edge (spotInView drags), the meadow
  await walkTo(page, async () => { const s = await spotInView(page, 'meadow'); await page.mouse.click(s[0], s[1]); }, '5 meadow');
  v = await village(page);
  // spots.meadow (V26-96) = the open meadow half-way between the town's west edge and the forest strip: (TOWN.x0 − MEADOW / 2, 20)
  expect(Math.hypot(v.player.x - (TOWN.x0 - MEADOW / 2), v.player.z - 20), '5: at the tapped meadow point').toBeLessThanOrEqual(0.3);
  await evidence(page, 'TC-066', 'meadow');
  // 6. "Chỉ đường": the dairy farm, the temple, "Ga tàu" (the three forest roads)
  for (const [row, sub] of [['Trang trại bò sữa'], ['Chùa'], ['Giao tiếp', 'Ga tàu']] as [string, string?][])
    await walkTo(page, () => guideTo(page, row, sub), `6 ${row}${sub ? ' → ' + sub : ''}`, 120_000);
  await evidence(page, 'TC-066', 'station');
});
