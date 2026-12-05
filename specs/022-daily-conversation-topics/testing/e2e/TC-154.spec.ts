import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, openMap, seedHv } from './helpers';

test.afterEach(closeOpened);

/** ≥ 2 minimum features of each §7 row that the 2D picture must list (test-cases.md examples + the §7 rows). */
const ROW: Record<string, string[]> = {
  conv1: ['lantern', 'awning', 'sign', 'terrace', 'menu', 'table', 'umbrella', 'parasol', 'bamboo', 'roof'],
  conv2: ['tower', 'canopy', 'revolvingDoor', 'balcon', 'sign', 'storeys', 'fountain', 'flag'],
  conv3: ['stall', 'cart', 'vault', 'canop', 'fruit', 'sign'],
  conv4: ['cup', 'straw', 'pearl', 'table', 'kiosk', 'window', 'sign'],
  conv5: ['bus', 'shelter', 'taxi', 'metro', 'signpost', 'clock'],
  conv6: ['redCross', 'greenCross', 'pharmacy', 'ambulance', 'helipad', 'cross'],
  conv7: ['column', 'atm', 'mailbox', 'post', 'clock', 'step', 'pediment'],
  airport: ['runway', 'plane', 'tower', 'terminal'],
  station: ['tracks', 'train', 'platform', 'clock', 'canopy'],
};

test('[022:AC-22.6] TC-154 2D cards: each topic place has its own picture listing ≥ 2 of its minimum features', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP, noWebGL: true });
  await openMap(page);
  await expect(page.locator('.village-card').first()).toBeVisible({ timeout: 30_000 });
  const pics: Record<string, string> = {};
  for (const id of Object.keys(ROW)) {
    const pic = page.locator(`.village-card[data-item="${id}"] [data-pic]`).first();
    await expect(pic, id).toHaveCount(1);
    pics[id] = (await pic.getAttribute('data-pic')) ?? '';
  }
  console.log('[TC-154]', JSON.stringify(pics));
  for (const [id, keys] of Object.entries(ROW)) {
    const codes = pics[id]!.split(',').map((s) => s.trim()).filter(Boolean);
    const hits = codes.filter((c) => keys.some((k) => c.toLowerCase().includes(k.toLowerCase())));
    expect(hits.length, `${id}: ${pics[id]}`).toBeGreaterThanOrEqual(2);
  }
  // own pictures: no two the same
  const values = Object.values(pics);
  expect(new Set(values).size, 'no shared picture').toBe(values.length);
  await evidence(page, 'TC-154', 1);
});
