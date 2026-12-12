import { expect, test } from '@playwright/test';
import { MAP, PHONE, closeOpened, evidence, newHv, openTemple } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-1.5] TC-006 "Quay lại" from S32 opened by a direct link opens S26', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  // the browser's previous page is another screen (S13 Tự học), then S32 by its link
  await page.goto('/tu-hoc');
  await page.waitForLoadState('networkidle');
  await openTemple(page);
  // 1. Chọn "Quay lại"
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect(page.locator('[data-village]')).toBeVisible();
  await evidence(page, 'TC-006', 1);
});
