/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, closeOpened, drag, guideTo, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-13.2] TC-074 a drag stops following; a new target or "Chỉ đường" follows again', async ({ browser }) => {
  test.setTimeout(150000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  const s = (await village(page)).spots.farSidewalk as [number, number];
  await page.mouse.click(s[0], s[1]);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  await drag(page, 300, 520, 60, 0);
  let v = await village(page);
  expect(v.follow).toBe(false);
  const t = v.target;
  const samples: any[] = [];
  while ((v = await village(page)).player.walking) { samples.push(v); await page.waitForTimeout(150); }
  for (const x of samples) expect(x.target).toEqual(t);
  expect(samples.length, 'the chibi went on walking').toBeGreaterThan(0);
  // 3. a new point → follow; drag again; "Chỉ đường" → follow
  await page.mouse.click(640, 420);
  await expect.poll(async () => (await village(page)).follow, { timeout: 2000 }).toBe(true);
  await drag(page, 300, 520, -60, 0);
  expect((await village(page)).follow).toBe(false);
  await guideTo(page, 'Khu trò chơi');
  await expect.poll(async () => (await village(page)).follow, { timeout: 2000 }).toBe(true);
});
