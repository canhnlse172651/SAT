import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, dismissMapBoxes, evidence, newHv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-1.2] TC-002 "Giải trí" opens the full-window S26', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await page.goto('/hv');
  await page.getByRole('navigation', { name: 'Thanh tab' }).getByRole('link', { name: 'Giải trí' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await dismissMapBoxes(page);
  await expect(page.getByRole('navigation', { name: 'Thanh tab' })).toHaveCount(0);
  // the shell stays mounted in focus mode (never remounted): none of its parts may be visible
  for (const sel of ['.hv-tabbar', '.hv-brand', '.hv-head', '.hv-head__cart']) await expect(page.locator(sel).first()).toBeHidden();
  await expect(page.getByRole('link', { name: 'Cửa hàng', exact: true })).toHaveCount(0);
  const h = page.getByRole('heading', { level: 1, name: 'Giải trí' });
  await expect(h).toBeVisible();
  const b = (await page.getByRole('button', { name: 'Quay lại' }).boundingBox())!;
  expect(b.x).toBeLessThan(80);
  expect(b.y).toBeLessThan(80);
  const hb = (await h.boundingBox())!;
  expect(hb.y).toBeLessThan(80);
  expect(hb.x).toBeLessThan(PHONE.width / 2);
  await evidence(page, 'TC-002');
});
