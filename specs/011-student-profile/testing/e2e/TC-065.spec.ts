// The owned items cannot load: error + "Thử lại" in "Trang bị của tôi", basic choices still work, "Lưu" off until they load.
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own, ownedPart, wardrobe } from './helpers';
import { ITEMS_ERROR, body, dirtyLine, drawn, openBtn, preview, radio, saveBtn, saveFigure, tile } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-17.10] [011:AC-16.22] TC-065 owned items fail to load: retry; "Lưu" off meanwhile', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await own(page, ['hat:cap']);
  await saveFigure(page, body('female'));
  // 1. block GET /api/me/figure/items, open the dialog
  await page.route('**/api/me/figure/items', (r) => r.abort());
  await page.goto('/hv/ho-so');
  await openBtn(page).click();
  await expect(wardrobe(page)).toBeVisible();
  await drawn(preview(page));
  await expect(ownedPart(page).getByText(ITEMS_ERROR, { exact: true })).toBeVisible();
  await expect(ownedPart(page).getByRole('button', { name: 'Thử lại' })).toBeVisible();
  // 2. "Màu tóc" in "Cơ bản" still works, "Lưu" stays off
  await radio(page, 'Màu tóc: Hồng').click();
  await expect(radio(page, 'Màu tóc: Hồng')).toBeChecked();
  await expect(preview(page)).toHaveAttribute('data-figure', /Tóc dài màu Hồng/);
  await expect(dirtyLine(page)).toBeVisible();
  await expect(saveBtn(page)).toBeDisabled();
  await evidence(page, 'TC-065', 2);
  // 3. unblock, "Thử lại"
  await page.unroute('**/api/me/figure/items');
  await ownedPart(page).getByRole('button', { name: 'Thử lại' }).click();
  await expect(tile(page, 'Mũ lưỡi trai')).toBeVisible();
  await expect(saveBtn(page)).toBeEnabled();
  await evidence(page, 'TC-065', 3);
});
