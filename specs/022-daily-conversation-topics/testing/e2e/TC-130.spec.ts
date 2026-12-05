import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, closeOpened, evidence, openMap3d, seedHv, village, waitStill } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-2.3] TC-130 a tap on "Nhà hàng" walks to its door (highlighted) and opens S31 at once', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  await waitStill(page);
  const name = page.locator('.village-label[data-item="conv1"]');
  await name.focus();
  await page.waitForTimeout(800);
  await name.click();
  let sawHighlight = false;
  let sawWalk = false;
  let sawOther = '';
  for (let i = 0; i < 300 && page.url().endsWith(MAP); i++) {
    const v = await village(page).catch(() => null);
    if (v) {
      if (v.highlight === 'conv1') sawHighlight = true;
      if (v.player?.walking) sawWalk = true;
    }
    const s = await page.locator('[data-screen]').first().getAttribute('data-screen').catch(() => null);
    if (s && s !== 'S26') sawOther = s;
    await page.waitForTimeout(100);
  }
  await expect(page).toHaveURL(/\/giai-tri\/nha-hang$/);
  await expect(page.locator('[data-screen="S31"]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Nhà hàng · 餐厅 cāntīng' })).toBeVisible();
  expect(sawWalk, 'walked').toBe(true);
  expect(sawHighlight, 'highlighted').toBe(true);
  expect(['', 'S31'], 'no loading screen / lobby between').toContain(sawOther);
  await expect(page.locator('[data-screen="S27"]')).toHaveCount(0);
  await evidence(page, 'TC-130', 1);
});
