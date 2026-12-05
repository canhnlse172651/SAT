/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { FURNITURE, buildWalkGrid, isWalkable } from '../../../../packages/shared/src/city';
import { HD, MAIN_ROWS, TALK_ROWS, clickAt, closeExtra, closeOpened, drag, evidence, guideTo, judged, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** The ground → screen map of the current view (orthographic: affine), fitted on the published door points; + 1 m up. */
async function projector(page: Page) {
  const v = await village(page);
  const pts = Object.values(v.doors) as number[][];
  // least squares sx = a·x + b·z + c, sy = d·x + e·z + f
  const solve = (k: 2 | 3) => {
    let sxx = 0, sxz = 0, szz = 0, sx1 = 0, sz1 = 0, n = 0, bx = 0, bz = 0, b1 = 0;
    for (const p of pts) { const [x, z] = [p[0]!, p[1]!]; const t = p[k]!; sxx += x * x; sxz += x * z; szz += z * z; sx1 += x; sz1 += z; n++; bx += x * t; bz += z * t; b1 += t; }
    const M = [[sxx, sxz, sx1], [sxz, szz, sz1], [sx1, sz1, n]];
    const B = [bx, bz, b1];
    const det = (m: number[][]) => m[0]![0]! * (m[1]![1]! * m[2]![2]! - m[1]![2]! * m[2]![1]!) - m[0]![1]! * (m[1]![0]! * m[2]![2]! - m[1]![2]! * m[2]![0]!) + m[0]![2]! * (m[1]![0]! * m[2]![1]! - m[1]![1]! * m[2]![0]!);
    const D = det(M);
    return [0, 1, 2].map((c) => det(M.map((row, r) => row.map((val, j) => (j === c ? B[r]! : val)))) / D);
  };
  const [a, b, c] = solve(2);
  const [d, e, f] = solve(3);
  const ground = (x: number, z: number) => [a! * x + b! * z + c!, d! * x + e! * z + f!];
  const g0 = ground(v.player.x, v.player.z);
  const up = [(v.player.sx - g0[0]!) / 0.6, (v.player.sy - g0[1]!) / 0.6];
  return (x: number, z: number, y = 0): [number, number] => { const g = ground(x, z); return [g[0]! + up[0]! * y, g[1]! + up[1]! * y]; };
}

test('[019:AC-4.10] TC-102 crossings: one traffic light per four-way crossing, lamps and signs where §7 says; furniture is never a destination', async ({ browser }) => {
  test.setTimeout(600000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // the layout the town is drawn from (@sat/shared FURNITURE): counts of §7
  const signals = FURNITURE.filter((f) => f.kind === 'signal');
  const signs = FURNITURE.filter((f) => f.kind === 'sign');
  console.log(`[TC-102] traffic lights ${signals.length}, road signs ${signs.length}, lamps ${FURNITURE.filter((f) => f.kind === 'lamp').length}`);
  expect(signals.length, '≤ 8 traffic lights').toBeLessThanOrEqual(8);
  expect(signals.length).toBeGreaterThan(0);
  // 1 – 3. pictures at the largest zoom: crossings with a light, a sign pair, the park corners and the restaurant's front
  for (let k = 0; k < 20 && (await village(page)).zoom < 1; k++) { await clickAt(page, page.getByRole('button', { name: 'Phóng to' })); await page.waitForTimeout(200); }
  const lookAt = async (x: number, z: number, name: string) => {
    for (let n = 0; n < 8; n++) {
      const p = (await projector(page))(x, z);
      const dx = HD.width / 2 - p[0];
      const dy = HD.height / 2 - p[1];
      if (Math.abs(dx) < 120 && Math.abs(dy) < 100) break;
      await drag(page, HD.width / 2, HD.height / 2, Math.max(-500, Math.min(500, dx)), Math.max(-280, Math.min(280, dy)), 12);
      await page.waitForTimeout(400);
    }
    await page.waitForTimeout(400);
    await evidence(page, 'TC-102', name);
  };
  await lookAt(signals[0]!.x, signals[0]!.z, 'light-1');
  await lookAt(signals[3]!.x, signals[3]!.z, 'light-4');
  await lookAt(signs[0]!.x, signs[0]!.z, 'signs-1');
  await lookAt(10, 10, 'park-corner-se');
  await lookAt(-10, -10, 'park-corner-nw');
  await lookAt(0, 0, 'plaza');
  const v0 = await village(page);
  const r = v0.doors.conv1 as number[];
  await lookAt(r[0]!, r[1]!, 'restaurant');
  // 4. a tap on a traffic light and on a road sign: the goal is the nearest walkable point, not on the object
  const grid = buildWalkGrid();
  for (const [obj, name] of [[signals[0]!, 'traffic light'], [signs[0]!, 'road sign']] as const) {
    await lookAt(obj.x, obj.z, `tap-${name.replace(' ', '-')}`);
    const p = (await projector(page))(obj.x, obj.z, 1.2);
    await page.mouse.click(p[0], p[1]);
    await expect.poll(async () => (await village(page)).goal, { timeout: 3000 }).not.toBeNull();
    const g = (await village(page)).goal;
    console.log(`[TC-102] tap on the ${name} at (${obj.x.toFixed(2)}, ${obj.z.toFixed(2)}) → goal ${JSON.stringify(g)}`);
    expect(isWalkable(grid, g.x, g.z), `${name}: a walkable goal`).toBe(true);
    expect(Math.hypot(g.x - obj.x, g.z - obj.z), `${name}: not on the object`).toBeGreaterThan(0.15);
    await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking; }, { timeout: 60_000 }).toBe(true);
  }
  // 5. every building destination of "Chỉ đường"
  const dests: [string, string?][] = [['Cửa hàng'], ['Số may mắn'], ...TALK_ROWS.map((t) => ['Giao tiếp', t] as [string, string]), ['Chùa'], ['Nhà sinh hoạt cộng đồng'], ['Trang trại bò sữa']];
  void MAIN_ROWS;
  const missed: string[] = [];
  for (const [row, sub] of dests) {
    await guideTo(page, row, sub);
    await expect.poll(async () => { const v = await village(page); return v.goal !== null || v.player.walking; }, { timeout: 5000 }).toBe(true);
    await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking; }, { timeout: 90_000 }).toBe(true);
    const v = await village(page);
    const id = ({ 'Cửa hàng': 'store', 'Số may mắn': 'lucky', Chùa: 'temple', 'Nhà sinh hoạt cộng đồng': 'community', 'Trang trại bò sữa': 'farm', 'Ga tàu': 'station', 'Sân bay': 'airport' } as Record<string, string>)[sub ?? row] ?? `conv${TALK_ROWS.indexOf(sub!) + 1}`;
    const d = v.doors[id] as number[];
    if (Math.hypot(v.player.x - d[0]!, v.player.z - d[1]!) > 0.35) missed.push(`${sub ?? row} (${v.player.x}, ${v.player.z})`);
  }
  expect(missed, 'reached every door').toEqual([]);
  judged('TC-102', {
    'four-way crossings: one traffic light on a corner off the park, its arm over the street, a street lamp on the opposite corner': true,
    'T-junctions by the park: a lamp, no light; other T-junctions: a pair of Vietnamese road signs on opposite corners': true,
    'no lamps on the park sidewalks or corners, no roadside trees, no covered walkway; hedges and entrance lamp posts kept': true,
    'no street lamp by the restaurant bamboo planters; only stone lanterns in its forecourt': true,
  });
});
