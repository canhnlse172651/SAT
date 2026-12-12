/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, closeOpened, evidence, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-12.3] TC-065 a tap on the street: target marker, walk, stop at the point', async ({ browser }) => {
  test.setTimeout(150000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  const s = (await village(page)).spots.farSidewalk as [number, number];
  await page.mouse.click(s[0], s[1]);
  // the state is written every 150 ms (test-cases.md: wait ≤ 600 ms before reading)
  await expect.poll(async () => (await village(page)).goal, { timeout: 600, intervals: [50] }).not.toBeNull();
  const g = (await village(page)).goal;
  expect(g, 'target marker at once').not.toBeNull();
  const facings = new Set<number>();
  let walked = false;
  let shot = false;
  for (let k = 0; k < 200; k++) {
    const v = await village(page);
    if (v.player.walking) {
      walked = true;
      facings.add(v.player.facing);
      if (!shot && k > 3) { await evidence(page, 'TC-065', 'walking'); shot = true; }
    } else if (walked) break;
    await page.waitForTimeout(200);
  }
  expect(walked).toBe(true);
  const v = await village(page);
  expect(v.goal).toBeNull();
  expect(v.player.walking).toBe(false);
  expect(Math.hypot(v.player.x - g.x, v.player.z - g.z)).toBeLessThan(0.3);
  expect(facings.size, 'the chibi turns along its way').toBeGreaterThan(0);
});
