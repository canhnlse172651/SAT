import { expect, test } from '@playwright/test';
import { HD, PHONE, closeOpened, dragMapTo, evidence, judged, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

// 2026-12-04: 1280 × 720 shows the hall's facade; 390 × 844 (the map turned for phones, 019) its side.
for (const vp of [HD, PHONE])
test(`[024:AC-2.1] [024:NFR-11] TC-008 the temple stands alone in the west outskirts with every feature of its table (${vp.width}×${vp.height})`, async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: vp, deviceScaleFactor: 2 });
  // 1. Mở S26
  await openMap(page);
  // 2. "Chỉ đường" → "Chùa", chờ nhân vật tới nơi
  await page.getByRole('button', { name: 'Chỉ đường' }).click();
  await page.getByRole('menuitem', { name: 'Chùa' }).click();
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 40_000 }).toBe(false);
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-008', `${vp.width}-1`);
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
  await dragMapTo(page, mid);
  await page.waitForTimeout(800);
  // the floating name is checked while the whole compound is in the window (at the next zoom step the hall's name sits above the window)
  // floating name "Chùa" right above, overlapping no other floating name
  const label = page.locator('.village-label[data-item="temple"]');
  await expect(label).toBeVisible();
  await expect.poll(async () => (await label.boundingBox())!.x, { timeout: 5000 }).toBeGreaterThanOrEqual(0);
  const lb = (await label.boundingBox())!;
  expect(lb.y).toBeGreaterThanOrEqual(0);
  expect(lb.x + lb.width).toBeLessThanOrEqual(vp.width);
  await evidence(page, 'TC-008', `${vp.width}-name`);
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
  // one zoom step closer, the compound in the middle
  await page.getByRole('button', { name: 'Phóng to' }).click();
  await page.waitForTimeout(1200);
  await dragMapTo(page, mid);
  await evidence(page, 'TC-008', `${vp.width}-2`);
  // the hall's facade close up (largest zoom, the hall's door at the middle)
  const door = async (): Promise<[number, number]> => {
    const p = (await village(page)).parts.temple;
    return [(p.hall[0] + p.censer[0]) / 2, (p.hall[1] + p.censer[1]) / 2];
  };
  await page.getByRole('button', { name: 'Phóng to' }).click();
  await page.waitForTimeout(1200);
  await dragMapTo(page, door);
  await evidence(page, 'TC-008', `${vp.width}-3`);
  // QA runs 2026-12-08-1457 and 2026-12-08-2359-rerun, screenshots TC-008-1280-1 … 3 and TC-008-390-1 … 3 (DPR 2)
  const phone = vp.width < 1024;
  judged(`TC-008 ${vp.width}`, {
    '#1 compound on a raised base, red walls with grey tiled caps, standing alone beyond the west forest strip': true,
    '#2 paifang facing "Đường lên chùa": 4 red pillars on gold bases, middle roof higher, dark grey tiles with gold edges, gold eave tips, gold ridge dragons, coloured beams, gold-framed plaque 福, stone base with steps': true,
    '#3 ≥ 1 bamboo grove (≥ 8 culms with leaves) on each side of the forecourt': true,
    '#4 bronze censer in the middle, ≥ 2 stone lanterns': true,
    '#5 hall at the end of the court: two-step grey podium, red railing, double stair with white balustrades, two-tier grey tiled roof, red gable with gold relief, red columns': true,
    // run 2026-12-08-1457: the corners of both roof tiers ended flat along straight hips (Fail); rerun 2026-12-08-2359
    // (TC-008-1280-2 / -3, TC-008-390-3): both tiers' edges sweep up towards every corner, the corner tips clearly raised
    '#5 the eave tips of the hall roof are upturned (đầu đao vểnh)': true,
    [phone ? '#5 phone: the hall turns its side to the viewer (podium, two-tier roof, gable, side wall)' : '#5 desktop: facade towards "Đường lên chùa" visible — grey brick walls with round windows, round red door with gold studs, plaque over the door']: true,
    '#7 ≥ 2 red lanterns at the gate': true,
    'no pagoda, no golden roof': true,
  });
});
