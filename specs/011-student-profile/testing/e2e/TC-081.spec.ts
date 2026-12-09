// Switching Nữ → Nam takes off the Nữ items and says so; back to Nữ they are offered again but not re-worn; ownership kept.
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import { body, fig, myItems, openDialog, preview, radio, saveFigure, tile, tileNames } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.26] [011:AC-16.4] TC-081 a base switch takes the other gender\'s items off with a message', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  const owned = ['hat:bow', 'bottom:skirt', 'hat:cap', 'outfit:aoDai'];
  await own(page, owned);
  await saveFigure(page, body('female', { hair: 'bun', hairColor: 'brown' }));
  await openDialog(page);
  // precondition: wearing Nơ cài tóc + Váy ngắn in the dialog
  await tile(page, 'Nơ cài tóc').click();
  await tile(page, 'Váy ngắn').click();
  const before = (await fig(preview(page)))!;
  // 1. Nam
  await radio(page, 'Nam').click();
  const after = (await fig(preview(page)))!;
  expect(after).toBe(
    before.replace('Nhân vật: Nữ', 'Nhân vật: Nam').replace('Nón: Nơ cài tóc', 'Nón: Không').replace('Quần / Váy: Váy ngắn', 'Quần / Váy: Quần short'),
  );
  expect(after).toContain('Tóc búi màu Nâu');
  await expect(wardrobe(page).getByText('Đã bỏ trang bị chỉ dành cho Nữ: Nơ cài tóc, Váy ngắn.', { exact: true })).toBeVisible();
  expect((await tileNames(page)).some((n) => /^(Nơ cài tóc|Váy ngắn)/.test(n))).toBe(false);
  await evidence(page, 'TC-081', 1);
  // 2. Nữ: tiles back, not worn
  await radio(page, 'Nữ').click();
  await expect(tile(page, 'Nơ cài tóc')).toHaveAccessibleName('Nơ cài tóc');
  await expect(tile(page, 'Váy ngắn')).toHaveAccessibleName('Váy ngắn');
  expect(await fig(preview(page))).toContain('Nón: Không');
  expect(await fig(preview(page))).toContain('Quần / Váy: Quần short');
  // 3. Áo dài, then Nam
  await tile(page, 'Áo dài Việt Nam').click();
  await radio(page, 'Nam').click();
  const third = (await fig(preview(page)))!;
  expect(third).toContain('Áo: Áo phông');
  expect(third).toContain('Quần / Váy: Quần short');
  expect(third).not.toContain('Áo dài');
  await expect(wardrobe(page).getByText('Đã bỏ trang bị chỉ dành cho Nữ: Áo dài Việt Nam.', { exact: true })).toBeVisible();
  await evidence(page, 'TC-081', 3);
  // 4. all 4 still owned
  expect((await myItems(page)).sort()).toEqual([...owned].sort());
});
