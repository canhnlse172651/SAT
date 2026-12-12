// /hv/ho-so?hop=nhan-vat opens S10 with the dialog on the saved figure (directly and from the Store's "Mặc …" button); a failed load drops it.
import { type Page, expect, test } from '@playwright/test';
import { PHONE, S10, WARDROBE, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import {
  LOAD_ERROR, body, describeFigure, dirtyLine, drawn, preview, saveBtn, saveFigure,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.19] [011:AC-16.11] TC-056 the link opens the dialog on the saved figure; Back closes it on S10; a load error drops it', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await own(page, ['hat:crown']);
  const X = body('female', { hair: 'bun' });
  await saveFigure(page, X);
  const shows = async (p: Page, what: string) => {
    await expect(wardrobe(p), `${what}: dialog open`).toBeVisible({ timeout: 20_000 });
    await drawn(preview(p));
    await expect(preview(p), `${what}: X is the current figure`).toHaveAttribute('data-figure', describeFigure(X));
    await expect(saveBtn(p), `${what}: Lưu off`).toBeDisabled();
    await expect(dirtyLine(p), `${what}: no unsaved line`).toHaveCount(0);
  };
  // 1. open /hv/ho-so?hop=nhan-vat directly (S10 visited before)
  await page.goto(S10);
  await page.goto(WARDROBE);
  await shows(page, '1');
  await evidence(page, 'TC-056', 1);
  await page.goBack();
  await expect(wardrobe(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  // 2. S24: "Vương miện" → "Mặc trong Nhân vật của tôi" / "Mặc ngay"
  await page.goto('/tu-hoc/cua-hang');
  await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Vương miện,/ }).click();
  await page.getByRole('button', { name: /^(Mặc trong Nhân vật của tôi|Mặc ngay)$/ }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so\?hop=nhan-vat$/);
  await shows(page, '2');
  await evidence(page, 'TC-056', 2);
  await page.goBack();
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-056', '2-back');
  console.log('[TC-056] 2: after Back', page.url());
  await expect.soft(page, '2: Back closes the dialog on S10').toHaveURL(/\/hv\/ho-so$/);
  await expect.soft(wardrobe(page), '2: Back closes the dialog').toHaveCount(0);
  // 3. GET /api/me/figure → 500, open the link
  await page.route('**/api/me/figure', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x","requestId":"qa"}}' })
      : route.continue(),
  );
  await page.goto(WARDROBE);
  const section = page.getByRole('region', { name: 'Nhân vật của tôi' });
  await expect(section.getByText(LOAD_ERROR, { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(wardrobe(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  await page.waitForTimeout(800);
  await expect(wardrobe(page)).toHaveCount(0);
  await evidence(page, 'TC-056', 3);
});
