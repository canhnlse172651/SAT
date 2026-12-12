import { expect, test } from '@playwright/test';
import { buyButton, choose, closeOpened, evidence, newHv, openLucky, selectBar, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-7.4] TC-034 total above the balance: "Mua" off, "Bạn cần thêm 50 xu để mua các số đã chọn."', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await wallet(page, 350);
  await openLucky(page);
  await choose(page, [1, 2, 3, 4]);
  await expect(buyButton(page)).toBeDisabled();
  await expect(selectBar(page).getByText('Bạn cần thêm 50 xu để mua các số đã chọn.', { exact: true })).toBeVisible();
  await evidence(page, 'TC-034');
});
