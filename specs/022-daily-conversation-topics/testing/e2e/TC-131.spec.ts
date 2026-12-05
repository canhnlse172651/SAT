import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, closeOpened, evidence, openMap, openMap3d, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-2.4] TC-131 the 2D card and the list item "Nhà hàng" open S31 at once, with the status label', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP, noWebGL: true });
  await openMap(page);
  const card = page.locator('.village-card[data-item="conv1"]');
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card.locator('.village-card__name')).toHaveText('Nhà hàng');
  await expect(card.locator('.village-label__count')).toHaveText(/^Hôm nay \d\/5$/);
  await evidence(page, 'TC-131', 1);
  let t0 = Date.now();
  await card.click();
  await expect(page).toHaveURL(/\/giai-tri\/nha-hang$/, { timeout: 5000 });
  await expect(page.getByRole('heading', { level: 1, name: 'Nhà hàng · 餐厅 cāntīng' })).toBeVisible();
  expect(Date.now() - t0).toBeLessThan(4000);
  // the equivalent list (3D map): the "Nhà hàng" item, by keyboard
  const g = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(g.page);
  const item = g.page.locator('.village-label[data-item="conv1"]');
  await expect(item).toHaveAttribute('aria-label', /Hôm nay \d\/5/);
  await expect(item.locator('.village-label__count')).toHaveText(/^Hôm nay \d\/5$/);
  await item.focus();
  t0 = Date.now();
  await g.page.keyboard.press('Enter');
  await expect(g.page).toHaveURL(/\/giai-tri\/nha-hang$/, { timeout: 5000 });
  expect(Date.now() - t0, 'opens at once').toBeLessThan(3000);
  await expect(g.page).not.toHaveURL(new RegExp(`${MAP}$`));
  await evidence(g.page, 'TC-131', 2);
});
