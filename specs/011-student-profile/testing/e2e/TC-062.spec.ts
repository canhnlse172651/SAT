// V26-105 (2026-12-09): "Đến Cửa hàng" of "Trang bị của tôi" (nothing owned) opens S26 and walks to the Store; unsaved changes ask first.
import { expect, test } from '@playwright/test';
import {
  LEAVE_FIGURE, NO_ITEMS, PHONE, S10, STARTER_FIGURES, addresses, api, closeExtra, closeOpened, evidence, newHv, ownedPart,
  startRecorder, walkedToStore, wardrobe,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.15] [011:AC-16.18] [011:AC-17.6] TC-062 nothing owned: "Đến Cửa hàng" walks to the Store on S26; unsaved changes ask first', async ({ browser }) => {
  test.setTimeout(300_000);
  // a fresh HV standing in for hv1 (owns nothing, saved figure) so runs never share state
  const { page } = await newHv(browser, { viewport: PHONE });
  await api(page, 'PUT', '/api/me/figure', STARTER_FIGURES.female);
  const saved = await api(page, 'GET', '/api/me/figure');
  const urls = addresses(page);
  // 1. open the dialog
  await page.goto(S10);
  await page.getByRole('button', { name: 'Nhân vật của tôi' }).click();
  await expect(wardrobe(page)).toBeVisible();
  const part = ownedPart(page);
  await expect(part.getByText(NO_ITEMS, { exact: true })).toBeVisible();
  const toStore = part.getByRole('button', { name: 'Đến Cửa hàng', exact: true });
  await expect(toStore).toBeVisible();
  await evidence(page, 'TC-062', '1');
  // 2. "Đến Cửa hàng" of "Trang bị của tôi"
  await startRecorder(page);
  await toStore.click();
  await walkedToStore(page, urls, '2');
  await evidence(page, 'TC-062', '2');
  // 3. "Quay lại" of S26 → S10 with the dialog; an unsaved hair colour; "Đến Cửa hàng" → "Ở lại"
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(page).toHaveURL(/\/hv\/ho-so\?hop=nhan-vat$/);
  await expect(wardrobe(page)).toBeVisible();
  await wardrobe(page).getByRole('radio', { name: 'Màu tóc: Nâu' }).check();
  await expect(wardrobe(page).getByText('Có thay đổi chưa lưu')).toBeVisible();
  await ownedPart(page).getByRole('button', { name: 'Đến Cửa hàng', exact: true }).click();
  const ask = page.getByRole('alertdialog').or(page.getByRole('dialog', { name: 'Thay đổi chưa lưu' }));
  await expect(ask.getByText(LEAVE_FIGURE)).toBeVisible();
  await evidence(page, 'TC-062', '3-ask');
  await ask.getByRole('button', { name: 'Ở lại' }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so\?hop=nhan-vat$/);
  await expect(wardrobe(page)).toBeVisible();
  await expect(wardrobe(page).getByRole('radio', { name: 'Màu tóc: Nâu' })).toBeChecked();
  await expect(wardrobe(page).getByText('Có thay đổi chưa lưu')).toBeVisible();
  // 4. "Đến Cửa hàng" → "Rời đi": changes dropped, S26 and the walk to the Store
  await startRecorder(page);
  await ownedPart(page).getByRole('button', { name: 'Đến Cửa hàng', exact: true }).click();
  await expect(ask.getByText(LEAVE_FIGURE)).toBeVisible();
  await ask.getByRole('button', { name: 'Rời đi' }).click();
  await walkedToStore(page, urls, '4');
  expect(await api(page, 'GET', '/api/me/figure'), '4: the saved figure is unchanged').toEqual(saved);
  await evidence(page, 'TC-062', '4');
});
