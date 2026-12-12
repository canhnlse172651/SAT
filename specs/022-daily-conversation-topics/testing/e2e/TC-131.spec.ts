import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, closeOpened, evidence, openMap, openMap3d, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-2.4] TC-131 the list item "Nhà hàng" opens S31 at once with its label; without WebGL no 2D topic card', async ({ browser }) => {
  test.setTimeout(150_000);
  // 1. the equivalent list (3D map): the "Nhà hàng" item, by keyboard
  const g = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(g.page);
  const item = g.page.locator('.village-label[data-item="conv1"]');
  await expect(item).toHaveAttribute('aria-label', /Hôm nay \d\/5/);
  await expect(item.locator('.village-label__count')).toHaveText(/^Hôm nay \d\/5$/);
  await item.focus();
  const t0 = Date.now();
  await g.page.keyboard.press('Enter');
  await expect(g.page).toHaveURL(/\/giai-tri\/nha-hang$/, { timeout: 5000 });
  expect(Date.now() - t0, 'opens at once').toBeLessThan(3000);
  await expect(g.page.getByRole('heading', { level: 1, name: 'Nhà hàng · 餐厅 cāntīng' })).toBeVisible();
  await expect(g.page).not.toHaveURL(new RegExp(`${MAP}$`));
  await evidence(g.page, 'TC-131', 1);
  // 2. WebGL off: S26 (019) has no 2D card of a topic building
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP, noWebGL: true });
  await openMap(page);
  await page.waitForTimeout(3000);
  const ids = ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7', 'airport', 'station'];
  let cards = 0;
  for (const id of ids) cards += await page.locator(`.village-card[data-item="${id}"]`).count();
  console.log('[TC-131] no-WebGL S26', JSON.stringify({ cards, scene3dError: await page.locator('[data-scene3d="error"]').count() }));
  expect(cards, 'no 2D topic card').toBe(0);
  expect(await page.locator('.village-card').count()).toBe(0);
  await evidence(page, 'TC-131', 2);
});
