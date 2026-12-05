import { expect, test } from '@playwright/test';
import { cell, choose, closeOpened, evidence, openLucky, seedHv, selectBar } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-5.2] TC-024 tapping a chosen cell unchooses it', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2, { hasTouch: true });
  await openLucky(page);
  await choose(page, [1, 2]);
  await cell(page, 1).tap();
  await expect(cell(page, 1)).toHaveAttribute('aria-selected', 'false');
  await expect(cell(page, 1).locator('.lucky-cell__mark')).toHaveCount(0);
  await expect(selectBar(page).locator('.lucky-select__count')).toHaveText('Đã chọn 1/10');
  await expect(selectBar(page).locator('.lucky-select__total')).toHaveText('Tổng: 100 xu');
  await evidence(page, 'TC-024');
});
