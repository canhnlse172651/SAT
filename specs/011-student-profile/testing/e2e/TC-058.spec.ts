// No item palettes, ever (nothing owned, items failing, wearing a top or an outfit); the outfit is drawn in its Store colour.
import { type Page, expect, test } from '@playwright/test';
import { decodeFigure } from '../../../../packages/shared/src/chibi';
import { judged } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import { ITEMS_ERROR, body, closeBtn, fig, openDialog, preview, saveFigure, tile } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const palettes = (page: Page) =>
  wardrobe(page).getByRole('group').evaluateAll((els) => els.filter((e) => e.querySelector('.fg-swatches')).map((e) => e.querySelector('legend')?.textContent?.trim()));

test('[011:AC-16.22] [011:AC-16.23] [011:AC-16.11] [011:AC-16.15] [011:AC-17.10] [011:AC-16.20] TC-058 no item palettes; the outfit in its original colour', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await saveFigure(page, body('female'));
  // 1. nothing owned
  await openDialog(page);
  expect(await palettes(page)).toEqual(['Màu da', 'Màu tóc']);
  for (const g of ['Màu áo', 'Màu quần / váy', 'Màu bộ trang phục']) await expect(wardrobe(page).getByText(g)).toHaveCount(0);
  await closeBtn(page).click();
  // 2. the items list fails
  await page.route('**/api/me/figure/items', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":{"code":"INTERNAL","message":"x","requestId":"qa"}}' }));
  await page.getByRole('button', { name: 'Nhân vật của tôi', exact: true }).click();
  await expect(wardrobe(page).getByText(ITEMS_ERROR, { exact: true })).toBeVisible();
  expect(await palettes(page)).toEqual(['Màu da', 'Màu tóc']);
  await evidence(page, 'TC-058', 2);
  await closeBtn(page).click();
  await page.unroute('**/api/me/figure/items');
  // 3. lần hai: owns aoDai + hoodie; wear the hoodie, then the áo dài
  await own(page, ['outfit:aoDai', 'top:hoodie']);
  await openDialog(page);
  await tile(page, 'Áo hoodie').click();
  expect(await palettes(page)).toEqual(['Màu da', 'Màu tóc']);
  let f = (await fig(preview(page)))!;
  expect(f).toContain('Áo: Áo hoodie');
  expect(f).not.toMatch(/Áo hoodie màu|Quần short màu/);
  await tile(page, 'Áo dài Việt Nam').click();
  expect(await palettes(page)).toEqual(['Màu da', 'Màu tóc']);
  f = (await fig(preview(page)))!;
  expect(f).toContain('Bộ trang phục: Áo dài Việt Nam');
  expect(f).not.toMatch(/Áo dài Việt Nam màu/);
  expect(f.match(/ màu /g) ?? [], 'only the hair colour').toHaveLength(1);
  const code = (await preview(page).getAttribute('data-figure-code'))!;
  expect(decodeFigure(code)?.outfitColor, 'the áo dài drawn in its fixed colour (red)').toBe('red');
  await page.mouse.move(1, 1);
  await wardrobe(page).locator('.fg-modal__preview').screenshot({ path: test.info().outputPath('figure.png') });
  await evidence(page, 'TC-058', 3);
  await closeBtn(page).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Rời đi' }).click();
  // 4. S24: the áo dài on the shelf
  await page.goto('/tu-hoc/cua-hang');
  await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Bộ trang phục' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Áo dài Việt Nam,/ }).click();
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-058', 4);
  // QA look at TC-058-3 / TC-058-4 (2026-12-09): the áo dài is the same red on the figure and in the Store.
  judged('TC-058', { 'áo dài on the figure = Store colour (red)': true });
});
