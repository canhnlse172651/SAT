import { expect, test } from '@playwright/test';
import { HD, closeOpened, label, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-7.4] TC-030 "Cửa hàng" opens S24 at once; its "Quay lại" focuses the building', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  let sawLoading = false;
  page.on('framenavigated', () => undefined);
  await label(page, 'store').focus();
  await page.keyboard.press('Enter');
  sawLoading = (await page.locator('.village-loading[data-loading="loading"]').count()) > 0;
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/);
  expect(sawLoading).toBe(false);
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect(label(page, 'store')).toBeFocused({ timeout: 30_000 });
});
