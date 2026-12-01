import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-2.1] TC-009 the temple door is ≥ 30 m from "Sân bay" / "Ga tàu", west of the town, with its features', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  // 1. Mở S26, đọc data-village
  await openMap(page);
  const v = await village(page);
  const M = 1.656; // 1 map metre in units
  const [tx, tz] = v.doors.temple;
  const [ax, az] = v.doors.airport;
  const [sx, sz] = v.doors.station;
  expect(Math.hypot(tx - ax, tz - az)).toBeGreaterThanOrEqual(30 * M);
  expect(Math.hypot(tx - sx, tz - sz)).toBeGreaterThanOrEqual(30 * M);
  expect(tx).toBeLessThanOrEqual(-41.9 - 10 * M);
  const f: string[] = v.features.temple;
  for (const k of ['paifang3', 'bambooGroves4', 'roof:doubleHipGable', 'roundDoor']) expect(f).toContain(k);
  expect(f).not.toContain('pagoda');
  console.log(`temple door ${tx},${tz} → airport ${(Math.hypot(tx - ax, tz - az) / M).toFixed(1)} m, station ${(Math.hypot(tx - sx, tz - sz) / M).toFixed(1)} m`);
});
