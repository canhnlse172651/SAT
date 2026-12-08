/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { CIVIC_LAYOUTS, FURNITURE, METRE, TOWN_DECOR } from '../../../../packages/shared/src/city';
import { DESKTOP, centreOn, closeOpened, evidence, openMap3d, seedHv, village, zoomTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-22.7] TC-231 no street lamp on the Nhà hàng forecourt nor within 3.8 m of its 2 bamboo planters; 6 stone lamps; lamps elsewhere kept', async ({ browser }) => {
  test.setTimeout(240_000);
  const rest = CIVIC_LAYOUTS.find((c) => c.kind === 'restaurant')!;
  const r = rest.r;
  const lamps = [...FURNITURE, ...TOWN_DECOR.furniture].filter((f: any) => f.kind === 'lamp');
  // the 2 bamboo planters by the street (part planterTree) and the 6 stone lanterns of the terrace (part bollard)
  const planters = (rest.boxes as any[]).filter((b) => b.part === 'planterTree');
  const stone = (rest.discs as any[]).filter((b) => b.part === 'bollard');
  console.log('[TC-231] restaurant rect', JSON.stringify(r), 'planters', JSON.stringify(planters), 'stone lamps', stone.length, 'street lamps total', lamps.length);
  const onCourt = lamps.filter((l: any) => l.x >= r.x0 && l.x <= r.x1 && l.z >= r.z0 && l.z <= r.z1);
  // test case (V26-97): the lamp of the crossing at (−20, −10) — e.g. at (−21,55; −11,55) — is allowed by AC-22.7, not counted
  const atCrossing = (l: any) => Math.hypot(l.x + 20, l.z + 10) <= 3;
  const crossing = lamps.filter(atCrossing);
  const nearBamboo = lamps.filter((l: any) => !atCrossing(l) && planters.some((p) => Math.hypot(l.x - p.x, l.z - p.z) < 3.8 * METRE));
  console.log('[TC-231] crossing lamps (allowed)', JSON.stringify(crossing));
  // other topic lots still have their forecourt lamps
  const others = CIVIC_LAYOUTS.filter((c) => ['hotel', 'market', 'cafe', 'transit', 'bank'].includes(c.kind));
  const otherLamps = others.map((c) => (c.furniture as any[]).filter((f) => f.kind === 'lamp').length);
  // pictures: walk round the lot at zoom 100 %
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  await zoomTo(page, 1);
  for (const [tag, x, z] of [['court', (r.x0 + r.x1) / 2 + 3, (r.z0 + r.z1) / 2], ['ne', r.x1, r.z0], ['se', r.x1, r.z1], ['sw', r.x0, r.z1], ['nw', r.x0, r.z0]] as const) {
    await centreOn(page, x, z);
    await page.waitForTimeout(600);
    await evidence(page, 'TC-231', tag);
  }
  const v = await village(page);
  console.log('[TC-231] conv1 features', JSON.stringify(v.features.conv1), 'other lots lamps', JSON.stringify(otherLamps));
  expect(onCourt, 'no street lamp on the forecourt').toEqual([]);
  expect(nearBamboo, 'no lamp within 3.8 m of the bamboo planters').toEqual([]);
  expect(planters.length).toBe(2);
  expect(stone.length, '6 stone lamps').toBe(6);
  for (const n of otherLamps) expect(n).toBeGreaterThan(0);
  expect(crossing.length, 'the crossing lamp nearby kept').toBeGreaterThan(0);
});
