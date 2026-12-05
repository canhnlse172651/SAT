import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newHv, openMap, openPanel, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-7.2] TC-039 "Đóng", Esc and a tap on the map close the panel; the tap sets no target, the chibi stays, nothing selected', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openMap(page);
  const panel = page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' });
  // 1. "Đóng"
  await openPanel(page);
  await panel.getByRole('button', { name: 'Đóng' }).click();
  await expect(panel).toHaveCount(0);
  // 2. Esc
  await openPanel(page);
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  // 3. a tap on the map outside the panel (a street point left of the chibi)
  await openPanel(page);
  const v0 = await village(page);
  await page.mouse.click(v0.player.sx - 200, v0.player.sy + 60);
  await expect(panel).toHaveCount(0);
  await page.waitForTimeout(1500);
  const v1 = await village(page);
  console.log('before', JSON.stringify(v0.player), 'after', JSON.stringify(v1.player), 'goal', JSON.stringify(v1.goal), 'highlight', v1.highlight);
  expect(v1.goal).toBeNull();
  expect(v1.player.walking).toBe(false);
  expect([v1.player.x, v1.player.z]).toEqual([v0.player.x, v0.player.z]);
  expect(v1.highlight).toBeNull();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await evidence(page, 'TC-039', 1);
});
