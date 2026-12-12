/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, closeExtra, closeOpened, guideTo, newHv, openMap, track, village, bodyPoint, bringIntoView } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-15.1] TC-085 "Chỉ đường" walks to the destination (highlighted building), dropping a pending action', async ({ browser }) => {
  test.setTimeout(240000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  await bringIntoView(page, 'quiz');
  const [x, y] = await bodyPoint(page, 'quiz');
  await page.mouse.click(x, y);
  await expect.poll(async () => (await village(page)).pending, { timeout: 3000 }).toBe('quiz');
  await page.mouse.move(5, 300);
  const check = (samples: any[], goal: any, hl: string | null) => {
    for (const s of samples) {
      expect(s.goal === null || (Math.abs(s.goal.x - goal.x) < 0.31 && Math.abs(s.goal.z - goal.z) < 0.31), JSON.stringify(s.goal)).toBe(true);
      if (s.player.walking) {
        expect(s.player.onWalk, 'on the walkable surface').toBe(true);
        expect(s.highlight).toBe(hl);
      }
      if (s.path) expect(s.path.length).toBeLessThanOrEqual(1.2 * s.path.grid + 0.01);
    }
  };
  // 1 – 2: "Cửa hàng"
  await guideTo(page, 'Cửa hàng');
  await page.mouse.move(5, 300); // test-cases.md: the pointer to the window's edge (hovering a building highlights it too)
  await expect(page.locator('#village-guide-menu')).toBeHidden();
  await expect.poll(async () => (await village(page)).pending, { timeout: 1000 }).toBeNull();
  const ds = (await village(page)).doors.store as number[];
  let t = await track(page);
  check(t, { x: ds[0], z: ds[1] }, 'store');
  // 3: "Khu trò chơi"
  await guideTo(page, 'Khu trò chơi');
  await page.mouse.move(5, 300); // test-cases.md: the pointer to the window's edge (hovering a building highlights it too)
  t = await track(page);
  check(t, { x: 10, z: -11.9 }, null);
  // 4: "Giao tiếp" → "Khách sạn"
  await guideTo(page, 'Giao tiếp', 'Khách sạn');
  await page.mouse.move(5, 300); // test-cases.md: the pointer to the window's edge (hovering a building highlights it too)
  await expect(page.locator('#village-guide-submenu')).toHaveCount(0);
  const dk = (await village(page)).doors.conv2 as number[];
  t = await track(page);
  check(t, { x: dk[0], z: dk[1] }, 'conv2');
  // 5: "Công viên" → "Hồ và cầu gỗ"
  await guideTo(page, 'Công viên', 'Hồ và cầu gỗ');
  await page.mouse.move(5, 300); // test-cases.md: the pointer to the window's edge (hovering a building highlights it too)
  t = await track(page);
  check(t, { x: 4.1, z: 4.1 }, null);
});
