import { expect, test } from '@playwright/test';
import { MAP, PHONE, api, closeOpened, enterHall, evidence, newHv, openMap, setBalance, sitOn, temple, templeItem } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-1.5] TC-005 "Quay lại" from S32 opened from S26 drops the unsent prayer', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await setBalance(page, 500);
  // S32 opened from S26 (the "Chùa" item of the equivalent list)
  await openMap(page);
  await templeItem(page).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/giai-tri\/chua$/);
  await expect.poll(async () => (await temple(page)).you, { timeout: 30_000 }).not.toBeNull();
  // 1. "Cầu nguyện", gõ "Thử" (the button is on a cushion of the hall)
  await enterHall(page);
  await sitOn(page, 14);
  await page.getByRole('button', { name: 'Cầu nguyện', exact: true }).click();
  await page.getByRole('textbox', { name: 'Lời cầu nguyện của bạn' }).fill('Thử');
  await evidence(page, 'TC-005', 1);
  // 2. Chọn "Quay lại": the prayer box is modal, the top bar's "Quay lại" sits behind it (not clickable), so the HV uses
  // the phone / browser back action, which AC-1.5 covers for an S32 opened from S26.
  await expect(page.getByRole('dialog', { name: 'Cầu nguyện' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect(page.locator('[data-village]')).toBeVisible();
  const mine = await api(page, 'GET', '/api/temple/prayers');
  expect(JSON.stringify(mine)).not.toContain('Thử');
  const t = await api(page, 'GET', '/api/temple');
  expect(t.balance).toBe(500);
  await evidence(page, 'TC-005', 2);
});
