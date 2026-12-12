import { expect, test } from '@playwright/test';
import { cell, choose, closeOpened, evidence, lucky, openLucky, seedHv, selectBar } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-5.3] TC-025 an 11th cell is not chosen: "Mỗi lần quay số bạn chỉ mua được tối đa 10 số."', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2);
  await openLucky(page);
  const ten = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  await choose(page, ten);
  await cell(page, 11).click();
  await expect(cell(page, 11)).toHaveAttribute('aria-selected', 'false');
  expect((await lucky(page)).selected).toEqual(ten);
  await expect(selectBar(page).getByText('Mỗi lần quay số bạn chỉ mua được tối đa 10 số.', { exact: true })).toBeVisible();
  await evidence(page, 'TC-025');
});
