import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openLucky } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-9.2] TC-043 no ticket: "Bạn chưa mua số nào cho lần quay số này."', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await openLucky(page);
  const mine = page.locator('.lucky-mine');
  await expect(mine.getByText('Bạn chưa mua số nào cho lần quay số này.', { exact: true })).toBeVisible();
  await expect(mine.locator('.lucky-list')).toHaveCount(0);
  await evidence(page, 'TC-043');
});
