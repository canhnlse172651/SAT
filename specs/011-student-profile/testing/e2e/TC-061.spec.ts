// An outfit replaces top and bottom; a top / bottom replaces the outfit; taking the outfit off gives the basic top and bottom.
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import { body, fig, openDialog, preview, saveFigure, tile, tiles } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.20] [011:AC-16.21] [011:AC-16.14] [011:AC-16.4] TC-061 outfits against tops and bottoms', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await own(page, ['top:hoodie', 'bottom:flare', 'bottom:pants', 'outfit:aoDai', 'outfit:dollDress']);
  await saveFigure(page, body('female'));
  await openDialog(page);
  const f = async () => (await fig(preview(page)))!;
  const pressed = () => tiles(page).and(page.locator('[aria-pressed="true"]')).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  // precondition in the dialog: Áo hoodie + Váy xòe
  await tile(page, 'Áo hoodie').click();
  await tile(page, 'Váy xòe').click();
  expect(await pressed()).toEqual(['Áo hoodie, Đang mặc', 'Váy xòe, Đang mặc']);
  // 1. Áo dài Việt Nam
  await tile(page, 'Áo dài Việt Nam').click();
  let now = await f();
  expect(now).toContain('Bộ trang phục: Áo dài Việt Nam');
  expect(now).not.toContain('Áo hoodie');
  expect(now).not.toContain('Váy xòe');
  expect(await pressed()).toEqual(['Áo dài Việt Nam, Cao cấp, Đang mặc']);
  await expect(wardrobe(page).locator('.fg-swatches')).toHaveCount(2);
  await evidence(page, 'TC-061', 1);
  // 2. Quần dài: the áo dài comes off, Áo phông + Quần dài
  await tile(page, 'Quần dài').click();
  now = await f();
  expect(now).not.toContain('Bộ trang phục');
  expect(now).toContain('Áo: Áo phông');
  expect(now).toContain('Quần / Váy: Quần dài');
  expect(await pressed()).toEqual(['Quần dài, Đang mặc']);
  // 3. Áo dài again, then off: Áo phông + Quần short
  await tile(page, 'Áo dài Việt Nam').click();
  expect(await f()).toContain('Bộ trang phục: Áo dài Việt Nam');
  await tile(page, 'Áo dài Việt Nam').click();
  now = await f();
  expect(now).toContain('Áo: Áo phông');
  expect(now).toContain('Quần / Váy: Quần short');
  expect(await pressed()).toEqual([]);
  // 4. Đầm búp bê xòe, then Áo hoodie
  await tile(page, 'Đầm búp bê xòe').click();
  expect(await f()).toContain('Bộ trang phục: Đầm búp bê xòe');
  expect(await pressed()).toEqual(['Đầm búp bê xòe, Cao cấp, Đang mặc']);
  await tile(page, 'Áo hoodie').click();
  now = await f();
  expect(now).not.toContain('Đầm búp bê xòe');
  expect(now).toContain('Áo: Áo hoodie');
  expect(now).toContain('Quần / Váy: Quần short');
  expect(await pressed()).toEqual(['Áo hoodie, Đang mặc']);
  await evidence(page, 'TC-061', 4);
});
