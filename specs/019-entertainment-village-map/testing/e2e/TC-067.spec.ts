/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { GAZEBO, POND, TOWN_DECOR, WEST_BARRIER, buildWalkGrid, isWalkable, nearestWalkable } from '../../../../packages/shared/src/city';
import { HD, closeExtra, closeOpened, evidence, newHv, openMap, spotInView, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const grid = buildWalkGrid();

async function tapSpot(page: Page, k: string, tapAt: { x: number; z: number } | null, what: string) {
  const s = await spotInView(page, k);
  await page.mouse.click(s[0], s[1]);
  await expect.poll(async () => (await village(page)).goal !== null || (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  const g = (await village(page)).goal;
  // the nearest walkable point (ties possible): no farther from the tapped point than the shared walk surface's nearest one
  const near = tapAt && nearestWalkable(grid, tapAt.x, tapAt.z);
  console.log(`[TC-067] ${what}: goal ${JSON.stringify(g)} tapped ${JSON.stringify(tapAt)} nearest ${JSON.stringify(near)}`);
  expect(g, `${what}: a target marker`).not.toBeNull();
  expect(isWalkable(grid, g.x, g.z), `${what}: the goal is walkable`).toBe(true);
  if (tapAt && near) expect(Math.hypot(g.x - tapAt.x, g.z - tapAt.z), `${what}: the walkable point nearest the tap`).toBeLessThanOrEqual(Math.hypot(near.x - tapAt.x, near.z - tapAt.z) + 0.3);
  await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking; }, { timeout: 90_000 }).toBe(true);
  const v = await village(page);
  expect(Math.hypot(v.player.x - g.x, v.player.z - g.z), `${what}: the chibi got there`).toBeLessThan(0.35);
  await expect(page).toHaveURL(/\/giai-tri$/);
  expect(v.pending).toBeNull();
  return g;
}

test('[019:AC-12.5] TC-067 a tap on water, a roof, a flower bed, the gazebo or the forest walks to the nearest walkable point', async ({ browser }) => {
  test.setTimeout(300000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  const bed = TOWN_DECOR.beds[0]!;
  await tapSpot(page, 'pond', { x: POND.x + 0.6, z: POND.z + 0.6 }, '1 pond');
  const roof = await tapSpot(page, 'roof', null, '2 roof');
  console.log('[TC-067] roof goal', JSON.stringify(roof));
  await tapSpot(page, 'bed', { x: bed.x, z: bed.z }, '3 flower bed');
  await tapSpot(page, 'gazebo', { x: GAZEBO.x, z: GAZEBO.z }, '4 gazebo');
  await evidence(page, 'TC-067', 'gazebo');
  // spots.forest (V26-96) = the middle of the forest strip west of the meadow, at z = 20
  const f = await tapSpot(page, 'forest', { x: (WEST_BARRIER.x0 + WEST_BARRIER.x1) / 2, z: 20 }, '5 forest');
  expect(f.x <= WEST_BARRIER.x0 + 0.01 || f.x >= WEST_BARRIER.x1 - 0.01, '5: on the grass at the edge of the forest strip').toBe(true);
  await evidence(page, 'TC-067', 'forest');
});
