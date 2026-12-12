import { expect, test } from '@playwright/test';
import { DESKTOP, centreOn, closeOpened, evidence, openMap3d, seedHv, village, zoomTo } from './helpers';

test.afterEach(closeOpened);

/** test-cases.md "S26 sau V26-69 – V26-90": the feature codes of each row of §7 "Diện mạo công trình chủ đề". */
const NEED: Record<string, (string | RegExp)[]> = {
  conv1: ['neoChinese', 'glassFront', 'windowTable', 'redColumns', 'lattice', 'bamboo', 'greenWall', 'stoneLions', 'awning', 'lanterns', 'moonWindow', 'sign', 'tiledRoof', 'goldEaves', 'redGables', 'lShape', 'wing', 'horseHeadWall', 'whiteWalls'],
  conv2: ['storeys4', 'tower', 'windowRows', /^balconies([4-9]|\d\d+)$/, 'sign', 'canopy', 'revolvingDoor', 'flagpoles2', 'plants2'],
  conv3: ['oneStoreyWide', 'glassVault', 'glassFront', 'sign', 'stripedCanopies', 'carts', 'stalls2', 'fruit3colours'],
  conv4: ['pavilion', 'orderWindow', 'cupOnRoof', 'straw', 'pearls', 'signs', 'tables2'],
  conv5: ['terminal', 'sign', 'waveRoof', 'clock', 'metroStairs', 'railings', 'metroSign', 'shelter', 'shelterBench', 'taxi', 'taxiRoofLight', 'signpost3'],
  conv6: ['whiteBuilding3', 'tower6', 'wings', 'redCross', 'helipad', 'sign', 'canopy', 'ramp', 'emergency', 'ambulance', 'pharmacy', 'greenCross'],
  conv7: ['columns4', 'columns6', 'steps', 'pediment', 'bankSign', 'atm', 'postOffice', 'postSign', 'clockTower', 'mailbox'],
};

test('[022:AC-22.1] TC-149 each topic building in town has every minimum feature of its §7 row (features + pictures at zoom 100 %)', async ({ browser }) => {
  test.setTimeout(600_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  const v = await village(page);
  const missing: string[] = [];
  for (const [id, need] of Object.entries(NEED)) {
    const have: string[] = v.features?.[id] ?? [];
    for (const n of need) if (!have.some((h) => (typeof n === 'string' ? h === n : n.test(h)))) missing.push(`${id}: ${n}`);
  }
  console.log('[TC-149] features', JSON.stringify(Object.fromEntries(Object.keys(NEED).map((id) => [id, v.features?.[id]]))));
  expect(missing).toEqual([]);
  // pictures: each building and its forecourt at zoom 100 % (the building stands behind its door)
  await zoomTo(page, 0.6);
  for (const id of Object.keys(NEED)) {
    await page.locator(`.village-label[data-item="${id}"]`).focus();
    await page.waitForTimeout(900);
    await evidence(page, 'TC-149', id);
  }
  expect(missing).toEqual([]);
});
