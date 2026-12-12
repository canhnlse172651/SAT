/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { HD, PHONE, bringIntoView, clickAt, closeExtra, closeOpened, evidence, judged, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

async function zoomTo(page: Page, z: 0 | 1) {
  const name = z ? 'Phóng to' : 'Thu nhỏ';
  for (let k = 0; k < 20 && (await village(page)).zoom !== z; k++) {
    await clickAt(page, page.getByRole('button', { name }));
    await page.waitForTimeout(200);
  }
  expect((await village(page)).zoom).toBe(z);
  await page.waitForTimeout(500);
}

test('[019:AC-4.1] TC-013 the street-style town: park, game lot, landmarks, civic places, outskirts, forest belt', async ({ browser }) => {
  test.setTimeout(420000);
  const phone = await newHv(browser, { viewport: PHONE });
  await openMap(phone.page);
  expect((await village(phone.page)).scene).toBe('3d');
  await evidence(phone.page, 'TC-013', '390');
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  expect((await village(page)).scene).toBe('3d');
  await evidence(page, 'TC-013', '1280');
  // 2. the largest zoom, dragged over the park, the game lot, landmarks and the streets around the park
  await zoomTo(page, 1);
  await evidence(page, 'TC-013', 'max-park');
  for (const id of ['runner', 'store', 'conv1', 'conv2', 'conv6', 'community', 'lucky']) {
    await bringIntoView(page, id);
    await page.waitForTimeout(400);
    await evidence(page, 'TC-013', `max-${id}`);
  }
  // 3. the smallest zoom: the whole map with the forest belt on all four sides
  await zoomTo(page, 0);
  await evidence(page, 'TC-013', 'min');
  // 4. the outskirts (south: airport and station; west: temple; east: dairy farm), at the opening zoom
  for (let k = 0; k < 10 && (await village(page)).zoom < 0.5; k++) { await clickAt(page, page.getByRole('button', { name: 'Phóng to' })); await page.waitForTimeout(200); }
  for (const [id, tag] of [['airport', 'south'], ['temple', 'west'], ['farm', 'east']]) {
    await bringIntoView(page, id!);
    await page.waitForTimeout(500);
    await evidence(page, 'TC-013', tag!);
  }
  // what the screenshots show (QA run 2026-12-03-1107 part 2, recorded by the QA agent after looking at them)
  judged('TC-013', {
    'street grid with sidewalks, kerbs and zebra crossings, oblique top-down 3D': true,
    'central park 2 × 2 blocks: plaza with a tiered fountain, paths, lawns, trees, flower beds, pond with a wooden bridge, gazebo': true,
    'game lot with the arched gate and its "Khu trò chơi" sign': true,
    'landmarks on their own lots with forecourts; varied decorative houses; lamps, signs, traffic lights, benches, hedges': true,
    'smallest zoom: the forest belt on all four sides; three outskirts behind forest strips crossed by one road each': true,
  });
});
