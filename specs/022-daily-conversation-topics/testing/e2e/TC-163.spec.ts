/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { APRON, CROSSING } from '../../../../packages/shared/src/city';
import { DESKTOP, MAP, TOPIC, centreOn, closeOpened, evidence, groundPx, mapBox, openMap3d, seedHv, village, waitStill, zoomTo } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-23.8] TC-163 exactly 3 planes parked still on the apron; a plane opens like "Sân bay"; the train still, the barrier open, no flashing lights', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  // at the "Sân bay" door, zoom 33 %
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
  await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: 'Sân bay' }).click();
  await page.waitForTimeout(500);
  await waitStill(page, 60_000);
  await zoomTo(page, 0.33);
  await centreOn(page, 20, 68);
  await page.waitForTimeout(800);
  // 1. the plane 10 times in 10 s; the 3 plane parts
  const planes: any[] = [];
  const trains: any[] = [];
  for (let i = 0; i < 10; i++) {
    const v = await village(page);
    planes.push(v.plane);
    trains.push(v.parts?.station?.train);
    await page.waitForTimeout(1000);
  }
  const v = await village(page);
  console.log('[TC-163] plane', JSON.stringify(planes[0]), 'parts', JSON.stringify(v.parts?.airport));
  for (const p of planes) expect(p).toEqual(planes[0]);
  expect(planes[0].x >= APRON.x0 && planes[0].x <= APRON.x1 && planes[0].z >= APRON.z0 && planes[0].z <= APRON.z1).toBe(true);
  expect(Object.keys(v.parts.airport).filter((k) => /^plane\d$/.test(k)).length).toBe(3);
  for (const t of trains) expect(t).toEqual(trains[0]);
  await evidence(page, 'TC-163', 'planes');
  // 3. the crossing: pictures 0.5 s apart are identical (barrier open, no flashing)
  await centreOn(page, (CROSSING.x0 + CROSSING.x1) / 2, (CROSSING.z0 + CROSSING.z1) / 2);
  await page.waitForTimeout(1000);
  const box = await mapBox(page);
  const clip = { x: box.x + box.width / 2 - 120, y: box.y + box.height / 2 - 120, width: 240, height: 240 };
  const shots: Buffer[] = [];
  for (let i = 0; i < 6; i++) {
    shots.push(await page.screenshot({ clip }));
    await page.waitForTimeout(500);
  }
  const same = shots.filter((s) => s.equals(shots[0]!)).length;
  console.log('[TC-163] crossing pictures identical', same, '/', shots.length);
  expect(same, 'the crossing does not change (no flashing lights, barrier still)').toBe(shots.length);
  await evidence(page, 'TC-163', 'crossing');
  // 2. tap a plane → walks to the terminal door → S31 "Sân bay"
  await centreOn(page, 29, (APRON.z0 + APRON.z1) / 2);
  await page.waitForTimeout(600);
  const w = await village(page);
  const p = w.parts.airport.plane2;
  const [gx, gy] = groundPx(w, 29, (APRON.z0 + APRON.z1) / 2);
  console.log('[TC-163] plane2 at', JSON.stringify(p), 'ground', Math.round(gx), Math.round(gy));
  await page.mouse.click(box.x + p[0], box.y + p[1]);
  let sawHighlight = false;
  for (let i = 0; i < 300 && page.url().endsWith(MAP); i++) {
    if ((await village(page).catch(() => ({}) as any)).highlight === 'airport') sawHighlight = true;
    await page.waitForTimeout(100);
  }
  await expect(page).toHaveURL(new RegExp(`${TOPIC('san-bay')}$`), { timeout: 30_000 });
  expect(sawHighlight).toBe(true);
});
