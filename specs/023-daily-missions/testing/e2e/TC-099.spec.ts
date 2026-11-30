import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-13.1] [023:AC-13.2] TC-099 "Đi tới" of "Hoàn thành chủ đề Sân bay" walks to the airport door and opens nothing', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['bridge', 'street-1@san-bay', 'quiz-5']);
  await openMap(page);
  const v0 = await village(page);
  expect(Math.hypot(v0.player.x - v0.spawn.x, v0.player.z - v0.spawn.z), 'chibi at the plaza').toBeLessThan(1);
  // 1. Panel → "Đi tới".
  await openPanel(page);
  await row(page, 'street-1@san-bay').getByRole('button', { name: 'Đi tới' }).click();
  await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toBeHidden();
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('airport');
  await expect.poll(async () => (await village(page)).highlight, { timeout: 5000 }).toBe('airport');
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 5000 }).toBe(true);
  expect((await village(page)).follow).toBe(true);
  await page.waitForTimeout(4000);
  await evidence(page, 'TC-099', 1);
  // the walk goes out along the road to the outskirts (z beyond the forest strip)
  // 2. Arrival: stops at the door, the target marker gone, S31 not opened.
  await expect
    .poll(async () => { const v = await village(page); const d = v.doors.airport; return Math.hypot(v.player.x - d[0], v.player.z - d[1]); }, { timeout: 60_000 })
    .toBeLessThan(2);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 5000 }).toBe(false);
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBeNull();
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('[data-screen="S31"]')).toHaveCount(0);
  await evidence(page, 'TC-099', 2);
});
