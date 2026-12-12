import { expect, test } from '@playwright/test';
import { MAP, PHONE, TEMPLE, closeOpened, evidence, newHv, openMap, templeItem } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-2.5] TC-014 back from S32 opened from the list item: focus returns to the "Chùa" item', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await openMap(page);
  // S32 opened from the list item (keyboard)
  await templeItem(page).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TEMPLE}$`));
  await expect(page.locator('[data-screen="S32"]')).toBeVisible();
  // 1. "Quay lại"
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect(templeItem(page)).toBeFocused({ timeout: 10_000 });
  await evidence(page, 'TC-014', 1);
});
