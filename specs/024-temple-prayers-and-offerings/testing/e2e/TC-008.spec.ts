import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, judged, newHv, openMap, village } from './helpers';
import type { Page } from '@playwright/test';

test.afterEach(closeOpened);

/** Drags the map (never a tap: every drag ≥ 40 px) until screen point `at()` sits at the window's middle. */
async function dragTo(page: Page, at: () => Promise<[number, number]>) {
  for (let k = 0; k < 4; k++) {
    const [x, y] = await at();
    const dx = Math.max(-500, Math.min(500, DESKTOP.width / 2 - x));
    const dy = Math.max(-340, Math.min(340, DESKTOP.height / 2 - y));
    if (Math.abs(dx) < 40 && Math.abs(dy) < 40) return;
    const sx = DESKTOP.width / 2 - dx / 2;
    const sy = DESKTOP.height / 2 - dy / 2;
    await page.mouse.move(sx, sy);
    await page.mouse.down();
    for (let s = 1; s <= 10; s++) await page.mouse.move(sx + (dx * s) / 10, sy + (dy * s) / 10);
    await page.mouse.up();
    await page.waitForTimeout(800);
  }
}

test('[024:AC-2.1] [024:NFR-11] TC-008 the temple stands alone in the west outskirts with every feature of its table', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: DESKTOP, deviceScaleFactor: 2 });
  // 1. Mở S26
  await openMap(page);
  // 2. "Chỉ đường" → "Chùa", chờ nhân vật tới nơi
  await page.getByRole('button', { name: 'Chỉ đường' }).click();
  await page.getByRole('menuitem', { name: 'Chùa' }).click();
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 40_000 }).toBe(false);
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-008', 1);
  const v = await village(page);
  // alone in the west outskirts: west of the town (x < −41.9), far from "Sân bay" / "Ga tàu"
  const [tx, tz] = v.doors.temple;
  expect(tx).toBeLessThan(-41.9 - 10 * 1.656);
  for (const other of ['airport', 'station']) {
    const [ox, oz] = v.doors[other];
    expect(Math.hypot(tx - ox, tz - oz)).toBeGreaterThanOrEqual(30 * 1.656);
  }
  // 3. Phóng to tới khi thấy rõ khuôn viên (drag the compound to the middle, one zoom step), chụp ảnh
  const mid = async (): Promise<[number, number]> => {
    const p = (await village(page)).parts.temple;
    return [(p.hall[0] + p.gate[0]) / 2, (p.hall[1] + p.gate[1]) / 2];
  };
  await dragTo(page, mid);
  await page.getByRole('button', { name: 'Phóng to' }).click();
  await page.waitForTimeout(1200);
  await dragTo(page, mid);
  await evidence(page, 'TC-008', 2);
  // floating name "Chùa" right above, overlapping no other floating name
  const label = page.locator('.village-label[data-item="temple"]');
  await expect(label).toBeVisible();
  await expect.poll(async () => (await label.boundingBox())!.x, { timeout: 5000 }).toBeGreaterThanOrEqual(0);
  const lb = (await label.boundingBox())!;
  expect(lb.y).toBeGreaterThanOrEqual(0);
  expect(lb.x + lb.width).toBeLessThanOrEqual(DESKTOP.width);
  for (const other of await page.locator('.village-label:not([data-item="temple"])').all()) {
    const ob = await other.boundingBox();
    if (!ob || !(await other.isVisible())) continue;
    const overlap = lb.x < ob.x + ob.width && ob.x < lb.x + lb.width && lb.y < ob.y + ob.height && ob.y < lb.y + lb.height;
    expect(overlap).toBe(false);
  }
  // the features the scene reports for the temple (the screenshots are judged by the QA agent)
  const f: string[] = (await village(page)).features.temple;
  for (const k of ['paifang3', 'redPillars4', 'goldBases', 'goldEaves', 'dragons', 'plaque', 'gateSteps', 'lanterns', 'bambooGroves4', 'censer', 'stoneLanterns4', 'podium2', 'doubleStair', 'redRailing', 'redColumns', 'brickWalls', 'roundWindows', 'roundDoor', 'roof:doubleHipGable', 'greyTiles', 'redGables', 'walls', 'wallTiles', 'base'])
    expect(f).toContain(k);
  expect(f.join(',')).not.toMatch(/pagoda|goldRoof/);
  // the hall's facade close up (largest zoom, the hall's door at the middle)
  const door = async (): Promise<[number, number]> => {
    const p = (await village(page)).parts.temple;
    return [(p.hall[0] + p.censer[0]) / 2, (p.hall[1] + p.censer[1]) / 2];
  };
  await page.getByRole('button', { name: 'Phóng to' }).click();
  await page.waitForTimeout(1200);
  await dragTo(page, door);
  await evidence(page, 'TC-008', 3);
  // QA run 2026-12-01-0429, screenshots TC-008-1 … 3 (zoom 0.74 and 1, DPR 2)
  judged('TC-008', {
    '#1 compound with red walls and grey tiled caps, standing alone beyond the west forest strip': true,
    '#2 paifang: 4 red pillars on gold bases, middle roof higher than the side roofs, dark grey tiles with gold edges, gold eave tips, gold ridge dragons, coloured beams, plaque, stone base with steps': true,
    '#3 ≥ 1 bamboo grove (≥ 8 culms with leaves) on each side of the forecourt': true,
    '#4 bronze censer in the middle, ≥ 2 stone lanterns': true,
    '#5 hall: two-step grey podium, red railing, double stair with white balustrades, two-tier grey roof, red gable with gold relief, red columns': true,
    '#5 hall: grey brick walls with round windows and the round red door with gold studs visible': false,
    '#5 hall: strongly upturned eave tips': false,
    '#7 ≥ 2 red lanterns at the gate': true,
    'no pagoda, no golden roof': true,
  });
});
