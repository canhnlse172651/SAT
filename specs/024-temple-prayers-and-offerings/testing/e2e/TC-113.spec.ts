import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { HALL_X, HD, PHONE, POINTS, closeOpened, enterHall, evidence, judged, newHv, openTemple, panelButtons, pixelDiff, temple, toScreen, walkTo } from './helpers';

test.afterEach(closeOpened);

// HALL_SIDE_BAMBOO of temple-art.ts (the groves of the grounds beside the hall, V26-85)
const SIDE_GROVES = [-1, 1].flatMap((s) => [
  { x: HALL_X + s * 12.6, z: -4.6 },
  { x: HALL_X + s * 12.4, z: 2.4 },
  { x: HALL_X + s * 16.8, z: -1.2 },
]);

/** Clips (page px, inside the window) around the side groves that are on screen. */
async function groveClips(page: Page) {
  const vp = page.viewportSize()!;
  const out: { x: number; y: number; width: number; height: number }[] = [];
  for (const g of SIDE_GROVES) {
    const q = await toScreen(page, g);
    const x0 = Math.max(0, q.x - 90);
    const x1 = Math.min(vp.width, q.x + 90);
    const y0 = Math.max(0, q.y - 230);
    const y1 = Math.min(vp.height - 220, q.y + 10);
    if (x1 - x0 >= 30 && y1 - y0 >= 60) out.push({ x: x0, y: y0, width: x1 - x0, height: y1 - y0 });
  }
  return out;
}
async function sway(page: Page) {
  const clips = await groveClips(page);
  let diff = 0;
  for (const c of clips) {
    const a = await page.screenshot({ clip: c });
    await page.waitForTimeout(2000);
    const b = await page.screenshot({ clip: c });
    diff += (await pixelDiff(page, a, b, 16)).diff;
  }
  return { clips: clips.length, diff };
}

test('[024:AC-5.1] [024:AC-15.4] TC-113 the temple grounds on both sides of the main hall: garden, walk, lanterns, wall, swaying bamboo, not walkable', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: HD, deviceScaleFactor: 2 });
  await openTemple(page);
  await enterHall(page);
  await page.waitForTimeout(1500);
  // 1. Chụp ảnh "Chánh điện" ở 1280 × 720
  await evidence(page, 'TC-113', 1);
  // 2. Hai ảnh cách 2 giây: the side groves sway
  const s = await sway(page);
  console.log('sway (motion on)', JSON.stringify(s));
  expect(s.clips).toBeGreaterThan(0);
  expect(s.diff).toBeGreaterThan(30);
  // 3. Chạm vào khuôn viên bên ngoài tường hai bên (cỏ, khóm tre, đèn đá)
  const before = await temple(page);
  for (const p of [
    { x: HALL_X - 11.4, z: 0 }, // stone lantern walk, west
    { x: HALL_X - 12.6, z: -4.6 }, // bamboo, west
    { x: HALL_X + 11.4, z: 4.5 }, // lantern, east
    { x: HALL_X + 12.4, z: 2.4 }, // bamboo, east
  ]) {
    const q = await toScreen(page, p);
    if (q.x < 4 || q.x > HD.width - 4) continue;
    await page.mouse.click(q.x, q.y);
    await page.waitForTimeout(1200);
    const st = await temple(page);
    expect(st.area).toBe('hall');
    console.log('tap', JSON.stringify(p), '→ you', JSON.stringify(st.you));
    expect.soft(st.you, `no new destination after tapping ${JSON.stringify(p)}`).toEqual(before.you);
    if (st.you?.x !== before.you?.x || st.you?.z !== before.you?.z) {
      await walkTo(page, POINTS.hallIn, 0.3);
      await page.waitForTimeout(500);
      before.you = (await temple(page)).you;
    }
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
  }
  await expect(page.locator('.temple-bar__area')).toHaveText('Chánh điện');
  await evidence(page, 'TC-113', 3);
  // 4. Ở 390 × 844 đi tới hai bên điện
  await page.setViewportSize(PHONE);
  await page.waitForTimeout(1500);
  const buttons = await panelButtons(page);
  await walkTo(page, { x: HALL_X - 7.6, z: 1.0 }, 0.9);
  await page.waitForTimeout(800);
  await evidence(page, 'TC-113', '4-west');
  await walkTo(page, { x: HALL_X + 7.6, z: 1.0 }, 0.9);
  await page.waitForTimeout(800);
  await evidence(page, 'TC-113', '4-east');
  expect(await panelButtons(page)).toEqual(buttons);
  await walkTo(page, POINTS.hallIn, 0.9);
  await evidence(page, 'TC-113', '4-door');
  // 5. prefers-reduced-motion: reduce → the bamboo stands still
  // (a device with the setting on: S32 opened with prefers-reduced-motion: reduce, like TC-103)
  const rm = await newHv(browser, { viewport: HD, deviceScaleFactor: 2, reducedMotion: true });
  await openTemple(rm.page);
  await rm.page.getByRole('button', { name: 'Vào chánh điện' }).click();
  await expect.poll(async () => (await temple(rm.page)).area, { timeout: 20_000 }).toBe('hall');
  await rm.page.waitForTimeout(1500);
  const r = await sway(rm.page);
  console.log('sway (reduced motion)', JSON.stringify(r));
  expect(r.clips).toBeGreaterThan(0);
  expect(r.diff).toBeLessThanOrEqual(30);
  await evidence(rm.page, 'TC-113', 5);
  // QA run 2026-12-03-1105, screenshots TC-113-1, -4-west, -4-east (DPR 2), judged by the QA agent
  judged('TC-113', {
    '#1 each side: flagstone walk with a stone kerb and 3 stone lanterns': true,
    '#1 each side: grass garden with 3 bamboo groves and low shrubs': true,
    '#1 red compound wall with grey tiled cap along each side and behind the hall\'s rear corners': true,
    '#1 pines beyond the wall and behind the hall': true,
    '#4 phone: the grounds show only at the two edges; cushions, statue and bottom panel as before': true,
  });
});
