/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { BARRIER, PLATFORM, RUNWAY, buildWalkGrid, nearestWalkable } from '../../../../packages/shared/src/city';
import { DESKTOP, MAP, centreOn, closeOpened, evidence, openMap3d, seedHv, tapGround, village, waitStill, zoomTo } from './helpers';

test.afterEach(closeOpened);

const grid = buildWalkGrid();

test('[022:AC-23.5] TC-159 from the terminal forecourt: runway, tracks, forest strip — the marker at the nearest walkable point, the chibi walks there, nothing opens', async ({ browser }) => {
  test.setTimeout(360_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
  await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: 'Sân bay' }).click();
  await page.waitForTimeout(500);
  await waitStill(page, 60_000);
  const bad: string[] = [];
  for (const [tag, x, z] of [
    ['runway middle', (RUNWAY.x0 + RUNWAY.x1) / 2, (RUNWAY.z0 + RUNWAY.z1) / 2],
    ['tracks far from the crossing', -26.5, PLATFORM.z1 - 1],
    ['forest strip', 14, (BARRIER.z0 + BARRIER.z1) / 2],
  ] as const) {
    await zoomTo(page, 0.5);
    await centreOn(page, x, z);
    await tapGround(page, x, z);
    await page.waitForTimeout(250);
    const g = (await village(page)).goal;
    const n = nearestWalkable(grid, x, z);
    console.log('[TC-159]', tag, JSON.stringify({ x, z }), 'goal', JSON.stringify(g), 'nearest', JSON.stringify(n));
    if (!g) bad.push(`${tag}: no marker`);
    else if (Math.hypot(g.x - n.x, g.z - n.z) >= 1.5) bad.push(`${tag}: marker not at the nearest walkable point`);
    await waitStill(page, 60_000);
    const p = (await village(page)).player;
    if (g && Math.hypot(p.x - g.x, p.z - g.z) > 0.6) bad.push(`${tag}: did not reach the marker`);
    await expect(page).toHaveURL(new RegExp(`${MAP}$`));
    await expect(page.locator('[data-screen="S30"], [data-screen="S31"]')).toHaveCount(0);
    await evidence(page, 'TC-159', tag.split(' ')[0]!);
  }
  expect(bad).toEqual([]);
});
