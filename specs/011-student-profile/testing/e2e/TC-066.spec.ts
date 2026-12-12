// A figure saved with garment colours: drawn and compared in the fixed colours, so the dialog shows no change.
import { expect, test } from '@playwright/test';
import { decodeFigure } from '../../../../packages/shared/src/chibi';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import {
  area, body, closeBtn, dirtyLine, discardBtn, drawn, fig, openBtn, preview, saveBtn, saveFigure, tile,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.7] [011:AC-19.3] TC-066 garment colours of a saved figure are ignored: no unsaved change', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await own(page, ['outfit:aoDai']);
  await saveFigure(page, body('female', { outfit: 'aoDai', topColor: 'blue', bottomColor: 'pink', outfitColor: 'green' }));
  // 1. S10
  await page.goto(S10);
  await drawn(area(page));
  const shown = (await fig(area(page)))!;
  expect(shown).toContain('Bộ trang phục: Áo dài Việt Nam');
  expect(shown).not.toMatch(/Áo dài Việt Nam màu|Xanh lá|Xanh dương|Hồng/);
  expect(decodeFigure((await area(page).getAttribute('data-figure-code'))!)?.outfitColor, 'drawn in its original colour').toBe('red');
  await evidence(page, 'TC-066', 1);
  // 2. dialog
  await openBtn(page).click();
  await drawn(preview(page));
  await expect(dirtyLine(page)).toHaveCount(0);
  await expect(saveBtn(page)).toBeDisabled();
  await expect(discardBtn(page)).toBeDisabled();
  // 3. Áo dài off, then on
  await tile(page, 'Áo dài Việt Nam').click();
  await expect(preview(page)).toHaveAttribute('data-figure', /Áo: Áo phông/);
  await tile(page, 'Áo dài Việt Nam').click();
  // 4. identical to the saved figure, no unsaved change, "Đóng" closes without asking
  await expect(preview(page)).toHaveAttribute('data-figure', shown);
  expect(await preview(page).getAttribute('data-figure-code')).toBe(await area(page).getAttribute('data-figure-code'));
  await expect(dirtyLine(page)).toHaveCount(0);
  await expect(saveBtn(page)).toBeDisabled();
  await closeBtn(page).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(wardrobe(page)).toHaveCount(0);
  await evidence(page, 'TC-066', 4);
});
