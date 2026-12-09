// Tile name labels on focus / hover, accessible names with "Cao cấp" / "Đang mặc", star and worn border, Space toggles.
import { type Locator, expect, test } from '@playwright/test';
import { HD, closeExtra, closeOpened, evidence, newHv, own } from './helpers';
import { body, openDialog, saveFigure, tile } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const labelShown = (t: Locator) =>
  t.locator('.fg-tile__name').evaluate((n) => {
    const s = getComputedStyle(n);
    const r = n.getBoundingClientRect();
    return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.5 && r.width > 1 && r.height > 1;
  });

test('[011:AC-16.27] [011:NFR-10] TC-082 floating names, star, worn mark, Space on a focused tile (1280 px)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  await own(page, ['hat:crown', 'hat:cap']);
  await saveFigure(page, body('female', { hat: 'crown' }));
  await openDialog(page);
  const crown = tile(page, 'Vương miện');
  const cap = tile(page, 'Mũ lưỡi trai');
  await page.mouse.move(1, 1);
  expect(await labelShown(crown), 'no label before focus').toBe(false);
  // 1. Tab to "Vương miện"
  for (let i = 0; i < 80 && !(await crown.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(crown).toBeFocused();
  await expect.poll(() => labelShown(crown)).toBe(true);
  await expect(crown.locator('.fg-tile__name')).toHaveText('Vương miện');
  await expect(crown).toHaveAccessibleName('Vương miện, Cao cấp, Đang mặc');
  await evidence(page, 'TC-082', 1);
  // 2. hover "Mũ lưỡi trai"
  await cap.hover();
  await expect.poll(() => labelShown(cap)).toBe(true);
  await expect(cap.locator('.fg-tile__name')).toHaveText('Mũ lưỡi trai');
  await expect(cap).toHaveAccessibleName('Mũ lưỡi trai');
  await evidence(page, 'TC-082', 2);
  // 3. star + worn mark on Vương miện only; Space toggles the focused tile
  await expect(crown.locator('.fg-tile__star')).toHaveCount(1);
  await expect(crown.locator('.fg-tile__check')).toHaveCount(1);
  await expect(cap.locator('.fg-tile__star')).toHaveCount(0);
  await expect(cap.locator('.fg-tile__check')).toHaveCount(0);
  const border = (t: Locator) => t.evaluate((e) => getComputedStyle(e).borderColor);
  expect(await border(crown)).not.toBe(await border(cap));
  await crown.focus();
  await page.keyboard.press('Space');
  await expect(crown).toHaveAccessibleName('Vương miện, Cao cấp');
  await page.keyboard.press('Space');
  await expect(crown).toHaveAccessibleName('Vương miện, Cao cấp, Đang mặc');
  await evidence(page, 'TC-082', 3);
});
