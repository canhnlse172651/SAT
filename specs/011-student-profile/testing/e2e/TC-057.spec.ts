// Exactly two palettes — "Màu da" (6) and "Màu tóc" (8) — named "<nhóm>: <màu>"; each pick updates the preview only.
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, wardrobe } from './helpers';
import { body, describeFigure, fig, myFigure, openDialog, preview, radio, saveFigure } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.22] [011:AC-16.4] TC-057 the skin and hair-colour palettes, picks update the preview at once', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  const X = body('female');
  await saveFigure(page, X);
  const saved = await myFigure(page);
  await openDialog(page);
  // 1. names of every swatch; number of palettes
  const dlg = wardrobe(page);
  await expect(dlg.locator('.fg-swatches')).toHaveCount(2);
  const names = (g: string) => dlg.getByRole('group', { name: g, exact: true }).getByRole('radio').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  expect(await names('Màu da')).toEqual(['Màu da: Trắng hồng', 'Màu da: Sáng', 'Màu da: Vàng nhạt', 'Màu da: Bánh mật', 'Màu da: Nâu', 'Màu da: Nâu đậm']);
  expect(await names('Màu tóc')).toEqual(
    ['Đen', 'Nâu', 'Vàng', 'Đỏ', 'Hồng', 'Xanh dương', 'Xanh lá', 'Trắng'].map((c) => `Màu tóc: ${c}`),
  );
  // 2. "Màu da: Bánh mật"
  await radio(page, 'Màu da: Bánh mật').click();
  await expect(preview(page)).toHaveAttribute('data-figure', describeFigure({ ...X, skin: 'tan' }));
  await expect(radio(page, 'Màu da: Bánh mật')).toBeChecked();
  // 3. "Màu tóc: Nâu"
  await radio(page, 'Màu tóc: Nâu').click();
  const now = (await fig(preview(page)))!;
  expect(now).toBe(describeFigure({ ...X, skin: 'tan', hairColor: 'brown' }));
  expect(now).toContain('Màu da: Bánh mật');
  expect(now).toContain('màu Nâu');
  await expect(radio(page, 'Màu tóc: Nâu')).toBeChecked();
  await expect(radio(page, 'Màu da: Bánh mật')).toBeChecked();
  await expect(radio(page, 'Tóc dài')).toBeChecked();
  await expect(radio(page, 'Nữ')).toBeChecked();
  expect(await myFigure(page), 'nothing saved').toEqual(saved);
  await evidence(page, 'TC-057', 1);
});
