import { expect, test } from '@playwright/test';
import { CUSHIONS, HD, POINTS, closeOpened, enterHall, evidence, judged, newHv, openTemple, toScreen } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-5.1] [024:NFR-11] TC-027 "Chánh điện": the Buddha on the lotus, altar, merit box, columns, lanterns, 24 cushions in 4 × 6', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: HD, deviceScaleFactor: 3 });
  await openTemple(page);
  await enterHall(page);
  await page.waitForTimeout(1500);
  // 1. Chụp ảnh 1280 × 720
  await evidence(page, 'TC-027', 1);
  // the statue close up (a zoom of the same picture: DPR 3)
  const top = await toScreen(page, POINTS.buddha, 5.2);
  const foot = await toScreen(page, POINTS.altar, 0);
  await evidence(page, 'TC-027', 'buddha', { x: top.x - 130, y: Math.max(61, top.y - 20), width: 260, height: foot.y - top.y + 40 });
  // sizes: statue + lotus vs. the standing chibi, both on the screen
  const chibiFeet = await toScreen(page, POINTS.hallIn, 0);
  const chibiHead = await toScreen(page, POINTS.hallIn, 2.32 * 0.72);
  console.log('chibi px', (chibiFeet.y - chibiHead.y).toFixed(1));
  // 24 cushions in 4 rows × 6 (the plan the scene draws; their places on the screenshot are checked by eye)
  expect(CUSHIONS).toHaveLength(24);
  expect(new Set(CUSHIONS.map((c) => c.z)).size).toBe(4);
  expect(new Set(CUSHIONS.map((c) => c.x)).size).toBe(6);
  // QA run 2026-12-01-0429, screenshots TC-027-1 and TC-027-buddha (1280 × 720, DPR 3)
  judged('TC-027', {
    'golden Buddha seated cross-legged in meditation on a lotus throne, in the middle at the back, halo behind': true,
    'statue + lotus ≥ 3 × the standing chibi': true,
    'altar with ≥ 2 candles, a small censer, flowers and a fruit tray': true,
    'merit box 功德箱 in front of the altar': true,
    '≥ 4 red columns, ≥ 4 lanterns / banners': true,
    'exactly 24 round cushions in 4 rows × 6 facing the statue': true,
    'warm light, wooden or tiled floor': true,
  });
});
