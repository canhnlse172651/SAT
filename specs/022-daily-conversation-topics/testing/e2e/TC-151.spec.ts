/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, openMap3d, seedHv, village, zoomTo } from './helpers';

test.afterEach(closeOpened);

const TOPIC_PLACES = ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7', 'airport', 'station'];
const SHAPE = /^(footprint|storeys|roof):/;

test('[022:AC-22.3] TC-151 every topic place differs from every other topic place and decorative house in ≥ 2 style keys (≥ 1 footprint / storeys / roof)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  await zoomTo(page, 0);
  await page.waitForTimeout(800);
  await evidence(page, 'TC-151', 'zoom0');
  const v = await village(page);
  console.log('[TC-151] styles', JSON.stringify(Object.fromEntries(TOPIC_PLACES.map((id) => [id, v.styles?.[id]]))));
  const bad: string[] = [];
  const differ = (a: string[], b: string[]) => {
    const diff = a.filter((k) => !b.includes(k));
    return diff.length >= 2 && diff.some((k) => SHAPE.test(k));
  };
  for (const id of TOPIC_PLACES) {
    const a: string[] = v.styles?.[id] ?? [];
    if (a.length === 0) bad.push(`${id}: no style keys`);
    for (const other of TOPIC_PLACES) if (other !== id && !differ(a, v.styles?.[other] ?? [])) bad.push(`${id} ~ ${other}`);
  }
  expect(bad).toEqual([]);
  // the decorative houses: their style keys and the 019 thresholds (≥ 16 houses, ≥ 8 styles) need `qa().houses`
  console.log('[TC-151] houses', JSON.stringify(v.houses ?? null)?.slice(0, 300));
  expect(v.houses, 'qa().houses (the decorative houses with their style keys) — as the test case reads it').toBeDefined();
  const houses: { style: string[] }[] = v.houses;
  for (const id of TOPIC_PLACES) for (const [k, h] of houses.entries()) if (!differ(v.styles[id], h.style)) bad.push(`${id} ~ house ${k}`);
  expect(houses.length).toBeGreaterThanOrEqual(16);
  expect(bad).toEqual([]);
});
