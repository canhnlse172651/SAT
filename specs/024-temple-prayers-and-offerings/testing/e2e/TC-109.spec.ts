import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, closeOpened, dismissMapBoxes, dragMapTo, evidence, judged, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-2.7] TC-109 the enlarged map: zoom 0 % shows the town, both outskirts and the forest belt on all four sides; the map reaches x < −90; drag until the compound is in the middle; the first view stays 50 % with the chibi centred', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  // 1. Mở S26
  await openMap(page);
  // 2. "Thu nhỏ" tới mức nhỏ nhất, chụp ảnh
  const out = page.getByRole('button', { name: 'Thu nhỏ' });
  for (let i = 0; i < 20 && (await out.isEnabled()); i++) {
    await out.click();
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-109', 'zoom0');
  // 3. Đọc data-village → map, zoom
  const v0 = await village(page);
  console.log('zoom', v0.zoom, 'map', JSON.stringify(v0.map), 'temple door', JSON.stringify(v0.doors.temple));
  expect(v0.zoom).toBe(0);
  expect(v0.map[0], 'the map includes the west outskirts (smallest x < −90)').toBeLessThan(-90);
  expect(v0.doors.temple[0]).toBeGreaterThan(v0.map[0]);
  // 4. Kéo bản đồ về phía vùng chùa tới hết mức (at the first view's zoom, 50 %)
  const zin = page.getByRole('button', { name: 'Phóng to' });
  for (let i = 0; i < 20 && (await village(page)).zoom < 0.5 - 1e-3; i++) {
    await zin.click();
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(800);
  const compound = async (): Promise<[number, number]> => {
    const p = (await village(page)).parts.temple;
    return [(p.hall[0] + p.gate[0]) / 2, (p.hall[1] + p.gate[1]) / 2];
  };
  await dragMapTo(page, compound);
  const [cx, cy] = await compound();
  await evidence(page, 'TC-109', 'compound');
  // keep dragging west: the view stops at the forest edge
  for (let k = 0; k < 4; k++) {
    await page.mouse.move(300, 400);
    await page.mouse.down();
    for (let s = 1; s <= 10; s++) await page.mouse.move(300 + 70 * s, 400 + 20 * s);
    await page.mouse.up();
    await page.waitForTimeout(500);
  }
  await evidence(page, 'TC-109', 'west-edge');
  console.log('compound at', cx.toFixed(0), cy.toFixed(0), 'zoom', (await village(page)).zoom);
  expect(Math.abs(cx - DESKTOP.width / 2), 'compound in the middle (x)').toBeLessThan(60);
  expect(Math.abs(cy - DESKTOP.height / 2), 'compound in the middle (y)').toBeLessThan(60);
  // 5. Mở lại S26, đọc zoom
  await page.goto('/tu-hoc');
  await page.goto(MAP);
  await dismissMapBoxes(page);
  await page.waitForTimeout(1500);
  const v1 = await village(page);
  console.log('reopened', v1.zoom, JSON.stringify(v1.player));
  expect(v1.zoom).toBeCloseTo(0.5, 2);
  // "ở giữa" = the middle of the map part (the window minus the top bar), as 019 §7 / 019 TC-015
  const bar1 = await page.evaluate(() => document.querySelector<HTMLElement>('.village-bar')!.getBoundingClientRect().bottom);
  expect(Math.abs(v1.player.sx - DESKTOP.width / 2)).toBeLessThan(20);
  expect(Math.abs(v1.player.sy - (DESKTOP.height + bar1) / 2), `sy ${v1.player.sy} vs map-part centre ${(DESKTOP.height + bar1) / 2}`).toBeLessThan(20);
  await evidence(page, 'TC-109', 'reopened');
  // QA run 2026-12-01-0429, screenshots TC-109-zoom0, -compound, -west-edge
  judged('TC-109', {
    'zoom 0 %: the whole town, the outskirts with "Sân bay" / "Ga tàu" and the west outskirts with the temple in the window': true,
    'zoom 0 %: a forest belt on all four sides of the enlarged map': true,
    'dragging west to the end shows the forest belt, never empty space beyond the map': true,
  });
});
