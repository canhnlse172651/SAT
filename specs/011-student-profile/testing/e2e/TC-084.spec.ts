// On the default figure every owned item (any gender) is shown but cannot be worn.
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own } from './helpers';
import { DEFAULT_ALT, openDialog, preview, tileNames, tiles } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.29] [011:AC-16.2] TC-084 default figure: all owned tiles shown, none can be worn', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await own(page, ['hat:bow', 'hat:fedora', 'hat:cap']);
  // 1. the tiles
  await openDialog(page);
  expect(await tileNames(page)).toEqual(['Mũ lưỡi trai', 'Nơ cài tóc', 'Mũ phớt']);
  for (const t of await tiles(page).all()) await expect(t).toBeDisabled();
  // 2. tapping each tile
  for (const t of await tiles(page).all()) await t.click({ force: true });
  await page.waitForTimeout(400);
  await expect(preview(page)).toHaveAttribute('data-figure', DEFAULT_ALT);
  await expect(tiles(page).and(page.locator('[aria-pressed="true"]'))).toHaveCount(0);
  await evidence(page, 'TC-084', 2);
});
