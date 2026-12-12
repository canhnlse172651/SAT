import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-13.1] TC-064 "Đi tới" of "Hoàn thành chủ đề Nhà hàng": panel closes, target at the Nhà hàng door, the chibi walks, camera follows, Nhà hàng highlighted (guide conv1)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
  await openMap(page);
  await openPanel(page);
  await row(page, 'topic@nha-hang').getByRole('button', { name: 'Đi tới' }).click();
  await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
  await expect.poll(async () => (await village(page)).guide, { timeout: 5000 }).toBe('conv1');
  await expect.poll(async () => (await village(page)).highlight, { timeout: 5000 }).toBe('conv1');
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 5000 }).toBe(true);
  const v = await village(page);
  console.log('goal', JSON.stringify(v.goal), 'door', JSON.stringify(v.doors.conv1), 'follow', v.follow);
  expect(v.goal).not.toBeNull();
  expect(Math.hypot(v.goal.x - v.doors.conv1[0], v.goal.z - v.doors.conv1[1])).toBeLessThan(1.5);
  expect(v.follow).toBe(true);
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-064', 1);
});
