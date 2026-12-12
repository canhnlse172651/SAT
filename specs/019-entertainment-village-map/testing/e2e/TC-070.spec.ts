/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, bodyPoint, bringIntoView, closeOpened, label, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-12.8] TC-070 a new target while walking replaces the old one', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  await bringIntoView(page, 'store');
  const [x, y] = await bodyPoint(page, 'store');
  await page.mouse.click(x, y);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  await page.waitForTimeout(600);
  const p1 = (await village(page)).player;
  await label(page, 'quiz').click();
  const dq = (await village(page)).doors.quiz as number[];
  await expect.poll(async () => { const g = (await village(page)).goal; return g ? Math.hypot(g.x - dq[0]!, g.z - dq[1]!) : 99; }, { timeout: 2000 }).toBeLessThan(0.05);
  expect((await village(page)).pending).toBe('quiz');
  // it goes on from where it is: never back towards the plaza it started from
  const sp = (await village(page)).spawn;
  const p2 = (await village(page)).player;
  expect(Math.hypot(p2.x - sp.x, p2.z - sp.z)).toBeGreaterThan(Math.hypot(p1.x - sp.x, p1.z - sp.z) - 0.5);
  await expect(page).toHaveURL(/ai-la-trieu-phu$/, { timeout: 40_000 });
  // 2. a new sidewalk point while walking to a building drops the building
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect.poll(async () => (await village(page)).scene, { timeout: 30_000 }).toMatch(/3d|still/);
  await page.waitForTimeout(800);
  const [sx, sy] = await bodyPoint(page, 'store');
  await page.mouse.click(sx, sy);
  await expect.poll(async () => (await village(page)).pending, { timeout: 3000 }).toBe('store');
  await page.waitForTimeout(500);
  await page.mouse.click(640, 560);
  await expect.poll(async () => (await village(page)).pending, { timeout: 2000 }).toBeNull();
  const g = (await village(page)).goal;
  expect(g).not.toBeNull();
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 30_000 }).toBe(false);
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/giai-tri$/);
});
