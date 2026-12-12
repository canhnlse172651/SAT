/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-107 – V26-115: the riverside village (Central-Highlands wooden houses on stone pads, huts, bushes, palms, rice
// plots) is scenery only: no name, no list item, no "Chỉ đường" row, no highlight; a tap walks beside it and opens nothing.
import { expect, test } from '@playwright/test';
import { RIVER, VILLAGE, buildWalkGrid, frontOfBox, isWalkable, villagePad } from '../../../../packages/shared/src/city';
import { HD, MAIN_ROWS, PARK_ROWS, TALK_ROWS, closeExtra, closeOpened, evidence, guideButton, judged, newHv, openMap, village } from './helpers';
import { centerOn, clickGround, inTurned, onCanvas, walkSamples, zoomIn, zoomMin } from './north';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/** −1 = left of the river's flow (its north bank, the flow runs west → east), +1 = right (south bank). */
function bank(x: number, z: number): number {
  let best = { d: Infinity, s: 0 };
  for (let i = 1; i < RIVER.length; i++) {
    const a = RIVER[i - 1]!;
    const b = RIVER[i]!;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const l2 = dx * dx + dz * dz;
    const t = l2 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2)) : 0;
    const d = Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t));
    if (d < best.d) best = { d, s: Math.sign(dx * (z - a.z) - dz * (x - a.x)) };
  }
  return best.s;
}
/** A name (the part before its description) that would be the village, a house, the rice, a bridge, the river or the mountains. */
const SCENERY = /(bản làng|\blàng\b|nhà sàn|ruộng|\bcầu\b|sông|núi|thác|biển hồ)/i;
const title = (n: string) => n.split('. ')[0]!.trim();

test('[019:AC-19.4] TC-129 the riverside village is scenery only', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // 1. the village in the middle, zoomed in; each hamlet on both banks and the valley
  await zoomMin(page);
  await zoomIn(page, 4);
  const sv = (await village(page)).spots.village as [number, number];
  console.log('[TC-129] 1: spots.village', sv);
  await centerOn(page, VILLAGE.houses[0]!.x, VILLAGE.houses[0]!.z);
  await zoomIn(page, 1);
  for (const [name, x, z] of [['1-west', -45, -80], ['1-lane', -5, -70], ['1-east', 40, -74], ['1-valley', 88, -45]] as const) {
    await centerOn(page, x, z);
    await page.mouse.move(1, 1);
    await page.waitForTimeout(700);
    await evidence(page, 'TC-129', name);
  }
  await zoomIn(page, 2);
  await centerOn(page, 45, -66.5);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(700);
  await evidence(page, 'TC-129', '1-houses-close');
  const H = VILLAGE.houses;
  const styles: Record<string, number> = {};
  for (const h of H) styles[h.style] = (styles[h.style] ?? 0) + 1;
  const north = H.filter((h) => bank(h.x, h.z) < 0).length;
  const oblique = H.filter((h) => { const m = ((h.ry % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); return m > 0.1 && m < Math.PI / 2 - 0.1; }).length;
  console.log('[TC-129] 1: houses', H.length, 'styles', JSON.stringify(styles), 'north bank', north, 'south bank', H.length - north, 'oblique', oblique,
    'huts', VILLAGE.huts.length, 'bushes', VILLAGE.bushes.length, 'palms', VILLAGE.palms.length, 'rice plots', VILLAGE.ricePlots.length, 'fields', VILLAGE.paddies.length);
  expect(H.length).toBeGreaterThanOrEqual(12);
  expect(H.length).toBeLessThanOrEqual(20);
  expect(north).toBeGreaterThanOrEqual(5);
  expect(H.length - north).toBeGreaterThanOrEqual(5);
  expect(oblique / H.length).toBeGreaterThanOrEqual(0.8);
  expect(VILLAGE.huts.length).toBeGreaterThanOrEqual(4);
  expect(VILLAGE.palms.length).toBeGreaterThanOrEqual(12);
  expect(VILLAGE.ricePlots.length).toBeGreaterThanOrEqual(6);
  for (const p of VILLAGE.ricePlots) expect(p.x, 'no rice at the foot of the mountains').toBeGreaterThan(-60);
  // QA run 2026-12-10-1002 (TC-129-1-*): wooden country houses — a long thatched house on stilts, stilt houses under steep
  // thatch, dark plank houses, log houses under thatch, small granaries on posts — no earth / lime / brick walls, no red
  // tiles; each on a raised stone pad with steps, grass before it; houses turned every way in loose hamlets; no bank trails,
  // no yards; brown earth bank rims; huts on decks over the water with boats; many bushes (some flowering), areca palms,
  // boulders at the water; rice in neat rectangular plots of brown earth, grids of equal fields (young / green / ripe,
  // egrets, a farmer in a conical hat, scarecrows); fenced vegetable plots, haystacks, bamboo, a water wheel; no names.
  judged('TC-129', {
    'step 1: 16 wooden Central-Highlands / country houses of ≥ 4 styles in loose hamlets, turned every way, on stone pads with grass before them': true,
    'step 1: huts with decks and boats, bushes (with flowers), areca palms, boulders at the water, brown bank rims, no trails / yards': true,
    'step 1: ≥ 6 neat rice plots on brown earth with equal fields on both banks, none by the mountains or in the valley; no floating name': true,
  });
  // 2. the keyboard list (Tab through every item) and every row of "Chỉ đường" (both submenus)
  const list = page.getByRole('list', { name: 'Công trình trên bản đồ' }).getByRole('button');
  const names = await list.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? e.textContent ?? ''));
  console.log('[TC-129] 2: list', names.length);
  expect(names.length).toBe(19);
  for (const n of names) expect(title(n), `2: list item "${n}"`).not.toMatch(SCENERY);
  await list.first().focus();
  const tabbed: string[] = [];
  for (let k = 0; k < 19; k++) {
    tabbed.push(await page.evaluate(() => (document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent ?? '').trim()));
    await page.keyboard.press('Tab');
  }
  for (const n of tabbed) expect(title(n), `2: focused "${n}"`).not.toMatch(SCENERY);
  await page.keyboard.press('Escape');
  await guideButton(page).click();
  const main = await page.locator('#village-guide-menu [role=menuitem]').allInnerTexts();
  console.log('[TC-129] 2: menu', JSON.stringify(main));
  expect(main).toEqual(MAIN_ROWS);
  await page.getByRole('menuitem', { name: 'Công viên', exact: true }).click();
  await page.waitForTimeout(400);
  const park = await page.locator('#village-guide-submenu [role=menuitem]').allInnerTexts();
  await page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }).click();
  await page.waitForTimeout(400);
  const talk = await page.locator('#village-guide-submenu [role=menuitem]').allInnerTexts();
  console.log('[TC-129] 2: submenus', JSON.stringify(park), JSON.stringify(talk));
  expect(park).toEqual(PARK_ROWS);
  expect(talk).toEqual(TALK_ROWS);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  // 3. the pointer over a village house highlights nothing
  await zoomMin(page);
  await zoomIn(page, 4);
  const h1 = VILLAGE.houses[1]!;
  const hp = await centerOn(page, h1.x, h1.z);
  await page.mouse.move(hp[0], hp[1]);
  await page.waitForTimeout(500);
  const hv = await village(page);
  console.log('[TC-129] 3: hover', hp, 'highlight', hv.highlight);
  expect(hv.highlight).toBeNull();
  // 4. a house (spots.village), a rice plot (spots.rice), the grass before a house's steps
  const h0 = VILLAGE.houses[0]!;
  await centerOn(page, h0.x, h0.z);
  const s4 = (await village(page)).spots.village as [number, number];
  expect(await onCanvas(page, s4)).toBe(true);
  await page.mouse.click(s4[0], s4[1]);
  const w4 = await walkSamples(page, 300, 180_000);
  const e4 = w4.at(-1)!;
  console.log('[TC-129] 4a: house tap goal', JSON.stringify(w4.find((q) => q.goal)?.goal), 'end', e4.x, e4.z, 'pending', JSON.stringify([...new Set(w4.map((q) => JSON.stringify(q.pending)))]));
  for (const q of w4) expect(q.pending, '4a: pending').toBeNull();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('.village-loading[data-loading="loading"]')).toHaveCount(0);
  expect(e4.onWalk).toBe(true);
  expect(inTurned(villagePad(h0), e4.x, e4.z), '4a: outside the house and its pad').toBe(false);
  expect(Math.hypot(e4.x - h0.x, e4.z - h0.z), '4a: beside the house').toBeLessThan(4.5);
  await evidence(page, 'TC-129', '4a-house-tap');
  const plot = VILLAGE.ricePlots[0]!;
  await centerOn(page, plot.x, plot.z);
  const s5 = (await village(page)).spots.rice as [number, number];
  expect(await onCanvas(page, s5)).toBe(true);
  await page.mouse.click(s5[0], s5[1]);
  const w5 = await walkSamples(page, 300, 180_000);
  const e5 = w5.at(-1)!;
  console.log('[TC-129] 4b: rice tap goal', JSON.stringify(w5.find((q) => q.goal)?.goal), 'end', e5.x, e5.z);
  for (const q of w5) expect(q.pending).toBeNull();
  await expect(page).toHaveURL(/\/giai-tri$/);
  expect(e5.onWalk).toBe(true);
  expect(inTurned(plot, e5.x, e5.z), '4b: outside the rice plot').toBe(false);
  expect(inTurned(plot, e5.x, e5.z, 1.5), '4b: next to the rice plot').toBe(true);
  await evidence(page, 'TC-129', '4b-rice-tap');
  // the grass just before a house's steps (the first house whose front point is walkable)
  const grid = buildWalkGrid();
  const fronts = VILLAGE.houses.map((h) => frontOfBox(villagePad(h), 0.4));
  // (another house than the one tapped in 4a, so the chibi walks there)
  const k = fronts.findIndex((f, i) => i > 1 && isWalkable(grid, f.x, f.z));
  const f = fronts[k]!;
  await clickGround(page, f.x, f.z);
  const w6 = await walkSamples(page, 300, 180_000);
  const e6 = w6.at(-1)!;
  console.log('[TC-129] 4c: before house', k, JSON.stringify(f), 'end', e6.x, e6.z, 'walkable fronts', fronts.filter((q) => isWalkable(grid, q.x, q.z)).length, '/', fronts.length);
  expect(e6.walking).toBe(false);
  expect(Math.hypot(e6.x - f.x, e6.z - f.z), '4c: reached the grass before the steps').toBeLessThan(0.6);
  for (const q of w6) expect(q.pending).toBeNull();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-129', '4c-before-steps');
});
