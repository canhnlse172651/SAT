/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, centreOn, closeOpened, evidence, openMap3d, seedHv, village, waitStill, zoomTo } from './helpers';

test.afterEach(closeOpened);

const ang = (r: number) => Math.atan2(Math.sin(r), Math.cos(r));

test('[022:AC-2.10] TC-230 the town buildings face south, Nhà hàng east; at its door the chibi faces west; back from S31 it stands with its back to the door', async ({ browser }) => {
  test.setTimeout(300_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  // 1. each building in the middle at 50 % (pictures)
  for (const id of ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7']) {
    await zoomTo(page, 0.5);
    const d = (await village(page)).doors[id];
    await centreOn(page, id === 'conv1' ? d[0] - 4 : d[0], id === 'conv1' ? d[1] : d[1] - 4);
    await page.waitForTimeout(600);
    await evidence(page, 'TC-230', id);
  }
  // the doors: the restaurant's door is on its east side (its building west of it), the others south of theirs
  const v = await village(page);
  const plans = v.doors;
  console.log('[TC-230] doors', JSON.stringify(Object.fromEntries(['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7'].map((k) => [k, plans[k]]))));
  // 2. the chibi at the restaurant door (it opens S31 on arrival after a tap, so the facing at the door is read after a
  //    "Chỉ đường" walk to the same door, which turns to the door and stops), then the tap opens S31
  await page.getByRole('button', { name: 'Chỉ đường', exact: true }).click();
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
  await page.getByRole('menu', { name: 'Giao tiếp' }).getByRole('menuitem', { name: 'Nhà hàng' }).click();
  await page.waitForTimeout(500);
  await waitStill(page, 60_000);
  await page.waitForTimeout(1000);
  const atDoor = (await village(page)).player;
  console.log('[TC-230] at the door', JSON.stringify(atDoor));
  // facing west = −x: rotation.y = −π/2 (facing π = north, −z — the town doors)
  expect(Math.abs(ang(atDoor.facing + Math.PI / 2)), 'faces west towards the restaurant door').toBeLessThan(0.4);
  // the name sits under the top bar while the chibi stands at the door (019: hidden there) — Tab to it and Enter, as
  // test-cases.md says; a pointer click waited forever (2026-12-03, 2026-12-08)
  const name = page.locator('.village-label[data-item="conv1"]');
  await name.focus();
  await page.waitForTimeout(600);
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/giai-tri\/nha-hang$/, { timeout: 30_000 });
  // 3. back: in front of the door, back to the door (facing east, +x: rotation.y = +π/2)
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect.poll(async () => (await village(page).catch(() => ({}))).player?.x, { timeout: 60_000 }).not.toBeUndefined();
  await waitStill(page);
  const b = await village(page);
  const d = b.doors.conv1;
  console.log('[TC-230] back', JSON.stringify(b.player), 'door', JSON.stringify(d));
  expect(Math.hypot(b.player.x - d[0], b.player.z - d[1])).toBeLessThan(1.5);
  expect(Math.abs(ang(b.player.facing - Math.PI / 2)), 'back to the door, facing east').toBeLessThan(0.4);
  await evidence(page, 'TC-230', 'back');
});
