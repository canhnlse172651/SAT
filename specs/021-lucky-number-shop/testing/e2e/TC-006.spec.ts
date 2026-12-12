import { expect, test } from '@playwright/test';
import { S28, buyButton, closeOpened, evidence, lucky, openLucky, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-1.6] TC-006 S28 cannot load: the error and "Thử lại", no 0 xu, no stand-in data, no "Mua"', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await seedHv(browser, 2);
  await openLucky(page); // the first-time rules box is closed beforehand
  await page.route('**/api/lucky', (r) => r.abort());
  await page.goto(S28);
  await expect(page.getByText('Không tải được Cửa hàng số may mắn. Vui lòng thử lại.')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(page.getByText(/\b0 xu/)).toHaveCount(0);
  await expect(page.getByText('Vé của tôi')).toHaveCount(0);
  await expect(page.getByText('Kết quả mới nhất')).toHaveCount(0);
  await expect(page.locator('.lucky-grid')).toHaveCount(0);
  if (await buyButton(page).count()) await expect(buyButton(page)).toBeDisabled();
  await evidence(page, 'TC-006', 1);
  await page.unroute('**/api/lucky');
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect.poll(async () => (await lucky(page)).status).toBe('ok');
  await expect(page.locator('.lucky-grid [data-n]')).toHaveCount(100);
  await expect(page.getByText(/^Số dư: /)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Vé của tôi' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Kết quả mới nhất' })).toBeVisible();
  await evidence(page, 'TC-006', 2);
});
