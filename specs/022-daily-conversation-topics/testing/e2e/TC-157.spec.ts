/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { CROSSING, METRE, PLATFORM, SIGNALS, TRACKS, TRACK_XS, TRAIN } from '../../../../packages/shared/src/city';
import { DESKTOP, centreOn, closeOpened, evidence, openMap3d, seedHv, village, zoomTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-23.3] TC-157 the station: clock + 火车站, platform ≥ 10 m with canopy along ≥ 2 tracks ≥ 20 m, a parked train, ≥ 2 signals, a level crossing; doors ≥ 12 m apart', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  const v = await village(page);
  const f: string[] = v.features?.station ?? [];
  console.log('[TC-157] features', JSON.stringify(f), 'doors', JSON.stringify(v.doors.station), JSON.stringify(v.doors.airport));
  for (const k of ['door', 'clock', 'sign', 'platform', 'canopy', 'train']) expect(f, k).toContain(k);
  expect((PLATFORM.z1 - PLATFORM.z0) / METRE, 'platform ≥ 10 m').toBeGreaterThanOrEqual(10);
  expect(TRACK_XS.length, '≥ 2 tracks').toBeGreaterThanOrEqual(2);
  expect((TRACKS.z1 - TRACKS.z0) / METRE, 'tracks ≥ 20 m').toBeGreaterThanOrEqual(20);
  expect(TRAIN.x).toBe(TRACK_XS[1]);
  expect(SIGNALS.length).toBeGreaterThanOrEqual(2);
  expect(CROSSING.x0).toBeLessThan(TRACKS.x0);
  expect(CROSSING.x1).toBeGreaterThan(TRACKS.x1);
  const da = v.doors.airport;
  const ds = v.doors.station;
  const gap = Math.hypot(da[0] - ds[0], da[1] - ds[1]);
  expect(gap / METRE, 'doors ≥ 12 m apart').toBeGreaterThanOrEqual(12);
  expect(gap).toBeGreaterThanOrEqual(19.87);
  await zoomTo(page, 1);
  for (const [tag, x, z] of [['hall', ds[0], ds[1] + 2], ['platform', -24, (PLATFORM.z0 + PLATFORM.z1) / 2], ['crossing', (CROSSING.x0 + CROSSING.x1) / 2, (CROSSING.z0 + CROSSING.z1) / 2]] as const) {
    await centreOn(page, x, z);
    await page.waitForTimeout(700);
    await evidence(page, 'TC-157', tag);
  }
  await zoomTo(page, 0.35);
  await centreOn(page, -22, 72);
  await page.waitForTimeout(700);
  await evidence(page, 'TC-157', 'overview');
});
