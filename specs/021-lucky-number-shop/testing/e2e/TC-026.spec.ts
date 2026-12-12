import { expect, test } from '@playwright/test';
import { buyUi, cell, closeOpened, evidence, newHv, openLucky, selectBar, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-5.4] TC-026 bought cells are "Đã mua" (icon + name), cannot be chosen; "Bạn đã mua 3/10 số …"', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { hasTouch: true });
  await wallet(page, 500);
  await openLucky(page);
  await buyUi(page, [1, 2, 3]);
  await cell(page, 1).tap({ force: true }); // a user can tap a bought (aria-disabled) cell
  for (const n of [1, 2, 3]) {
    await expect(cell(page, n)).toHaveAttribute('data-state', 'bought');
    await expect(cell(page, n).locator('.lucky-cell__mark--bought svg')).toBeVisible();
    expect((await cell(page, n).textContent())!.replace(/\s+,/g, ',')).toMatch(/, Đã mua$/);
  }
  await expect(cell(page, 1)).toHaveAttribute('aria-selected', 'false');
  await expect(selectBar(page).locator('.lucky-select__count')).toHaveText('Đã chọn 0/7');
  await expect(selectBar(page).getByText('Bạn đã mua 3/10 số cho lần quay số này.', { exact: true })).toBeVisible();
  await evidence(page, 'TC-026');
});
