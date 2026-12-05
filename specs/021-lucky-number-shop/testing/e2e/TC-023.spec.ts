import { expect, test } from '@playwright/test';
import { cell, closeOpened, evidence, openLucky, seedHv, selectBar } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-5.1] TC-023 tap, click, Enter, Space choose a cell with a mark beyond colour', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2, { hasTouch: true });
  await openLucky(page);
  await cell(page, 1).tap();
  await cell(page, 2).click();
  await cell(page, 3).focus();
  await page.keyboard.press('Enter');
  await cell(page, 4).focus();
  await page.keyboard.press('Space');
  for (const n of [1, 2, 3, 4]) {
    await expect(cell(page, n)).toHaveAttribute('aria-selected', 'true');
    await expect(cell(page, n).locator('.lucky-cell__mark svg')).toBeVisible();
  }
  await expect(selectBar(page).locator('.lucky-select__count')).toHaveText('Đã chọn 4/10');
  await expect(selectBar(page).locator('.lucky-select__total')).toHaveText('Tổng: 400 xu');
  await evidence(page, 'TC-023');
});
