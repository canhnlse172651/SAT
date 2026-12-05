import { expect, test } from '@playwright/test';
import { DESKTOP, arriveAt, closeOpened, evidence, guide, newHv, openMap, openPanel, preset, row, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-13.3] TC-066 standing at the lucky shop door, "Đi tới" of "Mua số may mắn": panel closes, no target, no walk, S28 not opened', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@nha-hang', 'lucky', 'run-1']);
  await openMap(page);
  await guide(page, 'Số may mắn');
  await arriveAt(page, 'lucky');
  await page.waitForTimeout(800);
  const v0 = await village(page);
  await openPanel(page);
  await row(page, 'lucky').getByRole('button', { name: 'Đi tới' }).click();
  await expect(page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' })).toHaveCount(0);
  let walked = false;
  for (let k = 0; k < 10; k++) {
    const v = await village(page);
    if (v.player.walking || v.goal) walked = true;
    await page.waitForTimeout(200);
  }
  const v1 = await village(page);
  console.log('before', JSON.stringify(v0.player), 'after', JSON.stringify(v1.player), 'goal', JSON.stringify(v1.goal));
  expect(walked).toBe(false);
  expect(Math.hypot(v1.player.x - v0.player.x, v1.player.z - v0.player.z)).toBeLessThan(0.05);
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-066', 1);
});
