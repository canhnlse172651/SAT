/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { GAZEBO, ITEM_PLANS, LOT_GATE } from '../../../../packages/shared/src/city';
import { HD, PHONE, closeExtra, closeOpened, evidence, guideTo, newHv, openMap, renderScale, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const towards = (v: any, id: keyof typeof ITEM_PLANS) => {
  const p = ITEM_PLANS[id];
  const want = Math.atan2(p.x - v.player.x, p.z - v.player.z);
  return Math.abs((((v.player.facing - want) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
};

test('[019:AC-15.5] TC-089 reduced motion: "Chỉ đường" puts the chibi there at once and opens nothing', async ({ browser }) => {
  test.setTimeout(240000);
  const { page } = await newHv(browser, { viewport: HD, reducedMotion: true });
  await openMap(page);
  // 1. the gazebo
  await guideTo(page, 'Công viên', 'Chòi nghỉ mát');
  const seen: any[] = [];
  for (let k = 0; k < 8; k++) { seen.push(await village(page)); await page.waitForTimeout(100); }
  expect(seen.some((s) => s.player.walking), '1: no walking frame').toBe(false);
  const last = seen.at(-1);
  expect(Math.hypot(last.player.x - GAZEBO.x, last.player.z - GAZEBO.z), '1: at the gazebo').toBeLessThan(GAZEBO.r + 0.8);
  // the view jumped with it (no slide): the last reads show the same target
  expect(seen.at(-1).target).toEqual(seen.at(-4).target);
  expect(Math.abs(last.player.sx - HD.width / 2), '1: the view is on the chibi').toBeLessThan(HD.width * 0.3);
  // 2. "Cửa hàng"
  await guideTo(page, 'Cửa hàng');
  await page.waitForTimeout(3000);
  let v = await village(page);
  const d = v.doors.store as number[];
  expect(Math.hypot(v.player.x - d[0]!, v.player.z - d[1]!), '2: right at the shop door').toBeLessThan(0.35);
  expect(towards(v, 'store'), '2: facing the door').toBeLessThan(0.35);
  await expect(page).toHaveURL(/\/giai-tri$/);
  // 3. "Khu trò chơi"
  await guideTo(page, 'Khu trò chơi');
  await page.waitForTimeout(3000);
  v = await village(page);
  expect(Math.hypot(v.player.x - LOT_GATE.x, v.player.z - LOT_GATE.z), '3: in the middle of the arched gate').toBeLessThan(0.35);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('.village-loading[data-loading="loading"]')).toHaveCount(0);
  await expect(page.getByText('Trò chơi này sắp ra mắt. Hãy quay lại sau.')).toHaveCount(0);
  await evidence(page, 'TC-089', 'reduced');
});

test('[019:AC-15.5] TC-089 a slow device (no reduced motion, quality lowered): "Chỉ đường" still walks the chibi', async ({ browser }) => {
  test.setTimeout(300000);
  const { page } = await newHv(browser, { viewport: PHONE, deviceScaleFactor: 2 });
  await openMap(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 25 });
  // V26-99: a slow device lowers the render scale (AC-11.6) instead of a "still" scene
  await expect.poll(async () => renderScale(page), { timeout: 120_000, intervals: [1000] }).toBeLessThan(2);
  console.log('[TC-089] slow: render scale', await renderScale(page));
  // 4. "Cửa hàng"
  await guideTo(page, 'Cửa hàng');
  const samples: any[] = [];
  const scenes = new Set<string>();
  const t0 = Date.now();
  let started = false;
  while (Date.now() - t0 < 120_000) {
    const v = await village(page);
    samples.push(v.player);
    scenes.add(v.scene);
    if (v.player.walking) started = true;
    if (started && !v.player.walking) break;
    await page.waitForTimeout(100);
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const walking = samples.filter((p) => p.walking);
  const places = new Set(walking.map((p) => `${p.x},${p.z}`));
  console.log(`[TC-089] slow: ${samples.length} samples, ${walking.length} walking, ${places.size} places, scenes ${[...scenes]}`);
  expect([...scenes], '4: scene always "3d"').toEqual(['3d']);
  expect(walking.length, '4: walking frames').toBeGreaterThanOrEqual(3);
  expect(places.size, '4: at different places (no jump)').toBeGreaterThanOrEqual(3);
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/giai-tri$/);
});
