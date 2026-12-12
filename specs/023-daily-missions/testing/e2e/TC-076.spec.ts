import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, missionsButton, newHv, openMap, preset } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-15.2] TC-076 focus: on the title when opened; Tab stays in the panel; closing returns it to "Nhiệm vụ"; the box\'s "Để sau" too', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await preset(page, ['topic@khach-san', 'temple', 'run-1'], [0, 0, 1], false);
  // 4. the daily box first (shown at the opening): focus on its title, "Để sau" → "Nhiệm vụ"
  await openMap(page, { keepBox: true });
  const box = page.getByRole('dialog', { name: 'Nhiệm vụ hôm nay' });
  await expect(box).toBeVisible({ timeout: 8000 });
  await expect(box.getByRole('heading', { name: 'Nhiệm vụ hôm nay' })).toBeFocused();
  await box.getByRole('button', { name: 'Để sau' }).focus();
  await page.keyboard.press('Enter');
  await expect(box).toHaveCount(0);
  await expect(missionsButton(page)).toBeFocused();
  // 1. open the panel
  await page.keyboard.press('Enter');
  const panel = page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' });
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('heading', { name: 'Nhiệm vụ hằng ngày' })).toBeFocused();
  // 2. Tab many times (forwards and backwards): never leaves the panel
  for (let k = 0; k < 12; k++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('.missions-panel'))).toBe(true);
  }
  for (let k = 0; k < 6; k++) {
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('.missions-panel'))).toBe(true);
  }
  await evidence(page, 'TC-076', 1);
  // 3. Esc → focus back on "Nhiệm vụ"
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(missionsButton(page)).toBeFocused();
});
