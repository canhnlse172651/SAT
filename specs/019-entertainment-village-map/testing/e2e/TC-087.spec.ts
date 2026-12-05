/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { GAZEBO, ITEM_PLANS } from '../../../../packages/shared/src/city';
import { HD, bringIntoView, clickAt, closeExtra, closeOpened, evidence, guideTo, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-15.3] TC-087 arriving by "Chỉ đường" opens nothing; a later tap on the building opens it at once', async ({ browser }) => {
  test.setTimeout(540000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  const arrive = async (row: string, sub?: string, at?: (v: any) => [number, number]) => {
    await guideTo(page, row, sub);
    // [data-village] is written every 150 ms: wait for the walk to start before waiting for its end
    await expect.poll(async () => { const v = await village(page); return v.goal !== null || v.player.walking; }, { timeout: 5000 }).toBe(true);
    await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking; }, { timeout: 60_000 }).toBe(true);
    await page.waitForTimeout(3000);
    await expect(page).toHaveURL(/\/giai-tri$/);
    await expect(page.locator('.village-loading')).toHaveCount(0);
    await expect(page.getByText('Trò chơi này sắp ra mắt. Hãy quay lại sau.')).toHaveCount(0);
    const v = await village(page);
    if (at) {
      const [x, z] = at(v);
      expect(Math.hypot(v.player.x - x, v.player.z - z), `stopped at the destination of ${row} ${sub ?? ""}`).toBeLessThan(0.35);
    }
    return v;
  };
  await arrive('Khu trò chơi', undefined, () => [10, -11.9]);
  const g = await arrive('Công viên', 'Chòi nghỉ mát');
  // 'gần tâm chòi': the walkable point nearest the gazebo's centre (its floor is not walkable)
  expect(Math.hypot(g.player.x - GAZEBO.x, g.player.z - GAZEBO.z), 'stopped next to the gazebo').toBeLessThan(GAZEBO.r + 0.8);
  // 'facing ≈ π' = turned to the door, the building behind it: for a turned landmark (lucky shop, hospital) the door faces
  // another way, so the check is the angle between the facing direction and the way to the building's centre
  const facing = (v: any, id: keyof typeof ITEM_PLANS) => {
    const p = ITEM_PLANS[id];
    const want = Math.atan2(p.x - v.player.x, p.z - v.player.z);
    const d = Math.abs((((v.player.facing - want) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
    return d;
  };
  let v = await arrive('Cửa hàng', undefined, (w) => w.doors.store);
  expect(Math.abs(Math.abs(v.player.facing) - Math.PI), 'store: facing ≈ π').toBeLessThan(0.35);
  expect(facing(v, 'store'), 'facing the store door').toBeLessThan(0.35);
  // a click on the building's floating name = on the building
  // the floating name can sit in the top bar's band after the camera follows: bring it into the map first
  await evidence(page, 'TC-087', 'store');
  await bringIntoView(page, 'store');
  const t0 = Date.now();
  await clickAt(page, page.locator('.village-label[data-item="store"]'));

  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 3000 });
  expect(Date.now() - t0).toBeLessThan(1500);
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect.poll(async () => (await village(page)).scene, { timeout: 30_000 }).toMatch(/3d|still/);
  v = await arrive('Số may mắn', undefined, (w) => w.doors.lucky);
  expect(facing(v, 'lucky'), 'facing the lucky shop door').toBeLessThan(0.35);
  v = await arrive('Giao tiếp', 'Bệnh viện & nhà thuốc', (w) => w.doors.conv6);
  expect(facing(v, 'conv6'), 'facing the hospital door').toBeLessThan(0.35);
  await evidence(page, 'TC-087', 'hospital');
  await bringIntoView(page, 'conv6');
  const t1 = Date.now();
  await clickAt(page, page.locator('.village-label[data-item="conv6"]'));
  await expect(page).toHaveURL(/\/giai-tri\/giao-tiep\//,{ timeout: 3000 });
  expect(Date.now() - t1, 'the topic screen opens at once (no walk)').toBeLessThan(1500);
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-087', 'topic');
});
