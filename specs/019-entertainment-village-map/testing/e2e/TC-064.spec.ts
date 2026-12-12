/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { HD, bodyPoint, closeOpened, dismissMapBoxes, label, newHv, village, waitScene } from './helpers';

test.afterEach(closeOpened);

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Clicks a point and samples `player.facing` every 100 ms while S26 is still there; the last facing read at the door. */
async function walkAndOpen(page: Page, at: [number, number], id: string, url: RegExp) {
  // every write of [data-village] is watched in the page (the SPA keeps window across the route change): the last facing
  // published while the chibi stands at the door — S24 opens on arrival without a loading screen, faster than a poll
  await page.evaluate((door) => {
    const w = window as any;
    w.__doorFacing = null;
    const el = document.querySelector('[data-village]')!;
    new MutationObserver(() => {
      try {
        const v = JSON.parse(el.getAttribute('data-village') ?? '{}');
        const d = v.doors?.[door];
        if (v.player && d && Math.hypot(v.player.x - d[0], v.player.z - d[1]) < 0.1) w.__doorFacing = v.player.facing;
      } catch { /* mid-write */ }
    }).observe(el, { attributes: true, attributeFilter: ['data-village'] });
  }, id);
  await page.mouse.click(at[0], at[1]);
  await expect(page).toHaveURL(url, { timeout: 45_000 });
  return page.evaluate(() => (window as any).__doorFacing as number | null);
}
/** Back on S26: the map shown, the chibi standing, ≥ 600 ms more (the state is written every 150 ms). */
async function settled(page: Page) {
  await waitScene(page);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(false);
  await page.waitForTimeout(700);
  return village(page);
}

test('[019:AC-12.2] TC-064 the chibi starts at the plaza and comes back in front of the building it opened, back to the door', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: HD });
  await page.goto('/hv');
  await page.getByRole('navigation').getByRole('link', { name: 'Giải trí' }).first().click();
  await waitScene(page);
  await dismissMapBoxes(page);
  // 1. at the spawn point in the middle of the plaza
  let v = await village(page);
  expect({ x: v.player.x, z: v.player.z }).toEqual(v.spawn);
  // 2. the body of "AI là triệu phú" → S27 → "Quay lại bản đồ"
  const fq = await walkAndOpen(page, await bodyPoint(page, 'quiz'), 'quiz', /ai-la-trieu-phu$/);
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  v = await settled(page);
  const q = v.doors.quiz as number[];
  console.log('[TC-064] quiz: facing at the door', fq, 'after coming back', v.player.facing, 'pos', v.player.x, v.player.z, 'door', q[0], q[1]);
  expect(fq, 'facing read at the door').not.toBeNull();
  expect(Math.abs(v.player.x - q[0]!)).toBeLessThanOrEqual(0.05);
  expect(Math.abs(v.player.z - q[1]!)).toBeLessThanOrEqual(0.05);
  expect(Math.abs(wrap(v.player.facing - fq! - Math.PI)), 'back to the door: f + π (± 0,1 rad)').toBeLessThanOrEqual(0.1);
  label(page, 'store');
  // 3. "Cửa hàng" → S24 → "Quay lại"
  const fs = await walkAndOpen(page, await bodyPoint(page, 'store'), 'store', /\/tu-hoc\/cua-hang/);
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  v = await settled(page);
  const s = v.doors.store as number[];
  console.log('[TC-064] store: facing at the door', fs, 'after coming back', v.player.facing, 'pos', v.player.x, v.player.z, 'door', s[0], s[1]);
  expect(fs, 'facing read at the door').not.toBeNull();
  expect(Math.abs(v.player.x - s[0]!)).toBeLessThanOrEqual(0.05);
  expect(Math.abs(v.player.z - s[1]!)).toBeLessThanOrEqual(0.05);
  expect(Math.abs(wrap(v.player.facing - fs! - Math.PI)), 'back to the door: f + π (± 0,1 rad)').toBeLessThanOrEqual(0.1);
});
