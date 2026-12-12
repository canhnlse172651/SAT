import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-14.2] TC-087 every Nhà hàng S29 / S30 link opens S31 at /giai-tri/nha-hang', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  for (const p of ['/giai-tri/giao-tiep/nha-hang', '/giai-tri/giao-tiep/nha-hang/1', '/giai-tri/giao-tiep/nha-hang/2', '/giai-tri/giao-tiep/nha-hang/3']) {
    await page.goto(p);
    await expect(page.locator('[data-screen="S31"]'), p).toBeVisible();
    await expect(page).toHaveURL(/\/giai-tri\/nha-hang$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Nhà hàng · 餐厅 cāntīng' })).toBeVisible();
    await expect(page.locator('[data-screen="S29"], [data-screen="S30"]')).toHaveCount(0);
  }
  await evidence(page, 'TC-087', 1);
});
