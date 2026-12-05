import { expect, test } from '@playwright/test';
import { DESKTOP, arriveAt, closeOpened, evidence, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-13.2] TC-065 arrival at the Nhà hàng door: stops, target gone, facing the door, S31 NOT opened; tapping Nhà hàng then opens S31', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
  await openMap(page);
  await openPanel(page);
  await row(page, 'topic@nha-hang').getByRole('button', { name: 'Đi tới' }).click();
  // 1. arrival
  await arriveAt(page, 'conv1');
  await expect.poll(async () => (await village(page)).goal, { timeout: 5000 }).toBeNull();
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(page.locator('[data-screen="S31"]')).toHaveCount(0);
  const v = await village(page);
  console.log('player', JSON.stringify(v.player), 'door', JSON.stringify(v.doors.conv1));
  await evidence(page, 'TC-065', 1);
  // 2. tap "Nhà hàng"
  // the building on screen, just above its door (data-village.doors = [x, z, screenX, screenY])
  const d = (await village(page)).doors.conv1;
  await page.mouse.click(d[2], d[3] - 40);
  await expect(page.locator('[data-screen="S31"]')).toBeVisible({ timeout: 20_000 });
  await evidence(page, 'TC-065', 2);
});
