import { expect, test } from '@playwright/test';
import { buyButton, buyUi, cell, closeOpened, evidence, lucky, newHv, openLucky, selectBar, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-5.5] TC-027 10 tickets: nothing can be chosen, "Mua" off, "Bạn đã mua đủ 10 số …"', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, 1000);
  await openLucky(page);
  await buyUi(page, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  await cell(page, 50).click();
  expect((await lucky(page)).selected).toEqual([]);
  await expect(cell(page, 50)).toHaveAttribute('aria-selected', 'false');
  await expect(buyButton(page)).toBeDisabled();
  await expect(page.locator('.lucky-grid [data-state="bought"]')).toHaveCount(10);
  await expect(selectBar(page).getByText('Bạn đã mua đủ 10 số cho lần quay số này. Hãy chờ kết quả lúc 20:00.', { exact: true })).toBeVisible();
  await evidence(page, 'TC-027');
});
