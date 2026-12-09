// Keyboard: Tab to "Nhân vật của tôi", Enter opens the dialog (?hop=nhan-vat), focus stays inside, "Đóng" returns focus, Back closes.
import { expect, test } from '@playwright/test';
import { HD, PHONE, S10, closeExtra, closeOpened, evidence, newHv, wardrobe } from './helpers';
import { area, body, closeBtn, drawn, openBtn, saveFigure } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

for (const vp of [PHONE, HD]) {
  const tag = `${vp.width}`;
  test(`[011:AC-16.11] [011:AC-17.6] [011:NFR-10] TC-055 keyboard open, focus trap, "Đóng" returns focus, Back closes (${tag} px)`, async ({ browser }) => {
    test.setTimeout(150_000);
    const { page } = await newHv(browser, { viewport: vp });
    await saveFigure(page, body('female'));
    await page.goto(S10);
    await drawn(area(page));
    // 1. Tab to the button, Enter
    const focusedName = () => page.evaluate(() => (document.activeElement as HTMLElement | null)?.textContent?.trim() ?? '');
    let found = false;
    for (let i = 0; i < 80 && !found; i++) {
      await page.keyboard.press('Tab');
      found = await openBtn(page).evaluate((el) => el === document.activeElement);
    }
    expect(found, 'Tab reaches "Nhân vật của tôi"').toBe(true);
    await page.keyboard.press('Enter');
    await expect(wardrobe(page)).toBeVisible();
    await expect(page).toHaveURL(/\/hv\/ho-so\?hop=nhan-vat$/);
    // focus is in the dialog
    await expect.poll(() => wardrobe(page).evaluate((d) => d.contains(document.activeElement))).toBe(true);
    // 2. Tab through every control: focus never leaves the dialog
    const seen = new Set<string>();
    for (let i = 0; i < 90; i++) {
      await page.keyboard.press('Tab');
      const inside = await wardrobe(page).evaluate((d) => d.contains(document.activeElement));
      expect(inside, `Tab ${i + 1}: focus stays in the dialog`).toBe(true);
      seen.add((await focusedName()) || String(await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))));
    }
    for (const n of ['Xoay phải', 'Đến Cửa hàng', 'Đóng']) expect([...seen], `Tab reaches ${n}`).toContain(n);
    await evidence(page, 'TC-055', `${tag}-1`);
    // 3. "Đóng" → focus back on "Nhân vật của tôi", no ?hop
    await closeBtn(page).focus();
    await page.keyboard.press('Enter');
    await expect(wardrobe(page)).toHaveCount(0);
    await expect(openBtn(page)).toBeFocused();
    await expect(page).toHaveURL(/\/hv\/ho-so$/);
    // 4. reopen, browser Back
    await page.keyboard.press('Enter');
    await expect(wardrobe(page)).toBeVisible();
    await page.goBack();
    await expect(wardrobe(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/hv\/ho-so$/);
    await expect(page.locator('[data-screen="S10"]')).toBeVisible();
    await evidence(page, 'TC-055', `${tag}-4`);
  });
}
