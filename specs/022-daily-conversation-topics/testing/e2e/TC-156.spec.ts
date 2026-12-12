/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { APRON, METRE, RUNWAY, TAXIWAY } from '../../../../packages/shared/src/city';
import { DESKTOP, centreOn, closeOpened, evidence, openMap3d, seedHv, village, zoomTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-23.2] TC-156 the airport: runway ≥ 24 × 3 m, taxiway, apron with exactly 3 parked planes, tower, glass terminal 机场 whose door is the building door', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  const v = await village(page);
  const f: string[] = v.features?.airport ?? [];
  console.log('[TC-156] features', JSON.stringify(f), 'parts', JSON.stringify(Object.keys(v.parts?.airport ?? {})));
  for (const k of ['glassFront', 'roofOverhang', 'door', 'sign', 'tower', 'plane', 'planes3', 'apron']) expect(f, k).toContain(k);
  // runway, taxiway, apron (the shared plan the map draws and walks)
  expect((RUNWAY.x1 - RUNWAY.x0) / METRE, 'runway ≥ 24 m').toBeGreaterThanOrEqual(24);
  expect((RUNWAY.z1 - RUNWAY.z0) / METRE, 'runway ≥ 3 m wide').toBeGreaterThanOrEqual(3);
  expect(TAXIWAY.z0).toBe(APRON.z1);
  expect(TAXIWAY.z1).toBe(RUNWAY.z0);
  // exactly 3 planes, parked on the apron
  const planes = Object.keys(v.parts?.airport ?? {}).filter((k) => /^plane\d$/.test(k));
  expect(planes.sort()).toEqual(['plane1', 'plane2', 'plane3']);
  expect(v.plane.x >= APRON.x0 && v.plane.x <= APRON.x1 && v.plane.z >= APRON.z0 && v.plane.z <= APRON.z1, 'plane on the apron').toBe(true);
  // the building's door = the terminal's door, south of the town
  expect(v.doors.airport[0]).toBeCloseTo(9.95, 1);
  // pictures at zoom 100 %: terminal + tower, apron, runway (markings, edge lights)
  await zoomTo(page, 1);
  for (const [tag, x, z] of [['terminal', v.doors.airport[0], v.doors.airport[1] + 2], ['apron', 29, (APRON.z0 + APRON.z1) / 2], ['runway-w', 12, (RUNWAY.z0 + RUNWAY.z1) / 2], ['runway-e', 38, (RUNWAY.z0 + RUNWAY.z1) / 2]] as const) {
    await centreOn(page, x, z);
    await page.waitForTimeout(700);
    await evidence(page, 'TC-156', tag);
  }
  await zoomTo(page, 0.35);
  await centreOn(page, 25, 72);
  await page.waitForTimeout(700);
  await evidence(page, 'TC-156', 'overview');
});
