// V26-105 (2026-12-09): owned items, none for the figure's base: "Đến Cửa hàng" of "Trang bị của tôi" walks to the Store on S26.
import { expect, test } from '@playwright/test';
import {
  PHONE, S10, STARTER_FIGURES, addresses, api, closeExtra, closeOpened, evidence, newHv, noItemsFor, own, ownedPart, startRecorder,
  walkedToStore, wardrobe,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.28] [011:AC-16.18] TC-083 a Nam figure owning only "Nơ cài tóc": no tile, the line and "Đến Cửa hàng" walking to the Store', async ({ browser }) => {
  test.setTimeout(240_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await api(page, 'PUT', '/api/me/figure', STARTER_FIGURES.male);
  await own(page, ['hat:bow']);
  const urls = addresses(page);
  // 1. open the dialog, read "Trang bị của tôi"
  await page.goto(S10);
  await page.getByRole('button', { name: 'Nhân vật của tôi' }).click();
  await expect(wardrobe(page)).toBeVisible();
  const part = ownedPart(page);
  await expect(part.getByText(noItemsFor('Nam'), { exact: true })).toBeVisible();
  await expect(part.locator('[aria-pressed]')).toHaveCount(0);
  await evidence(page, 'TC-083', '1');
  // 2. "Đến Cửa hàng" of that part
  await startRecorder(page);
  await part.getByRole('button', { name: 'Đến Cửa hàng', exact: true }).click();
  await walkedToStore(page, urls, '2');
  await evidence(page, 'TC-083', '2');
});
