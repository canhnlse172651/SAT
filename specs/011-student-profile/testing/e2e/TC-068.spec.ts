// Saving a visible change stores a 13-character code with the fixed garment colours; going back to the saved value clears "dirty".
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import {
  SAVED, area, body, dirtyLine, fig, myFigure, openDialog, preview, radio, saveBtn, saveFigure, tile,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.7] [011:AC-17.1] [011:AC-16.8] [011:AC-19.3] TC-068 save stores the fixed garment colours; back to the old value is no change', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await own(page, ['outfit:aoDai', 'hat:cap']);
  await saveFigure(page, body('female', { topColor: 'blue' }));
  // 1. "Mũ lưỡi trai", "Lưu"
  await openDialog(page);
  await tile(page, 'Mũ lưỡi trai').click();
  await expect(dirtyLine(page)).toBeVisible();
  const chosen = (await fig(preview(page)))!;
  await saveBtn(page).click();
  await expect(page.getByText(SAVED, { exact: true })).toBeVisible();
  await expect(wardrobe(page)).toBeVisible();
  await expect(area(page)).toHaveAttribute('data-figure', chosen);
  // 2. the stored code and GET /api/me/figure
  const code = (await preview(page).getAttribute('data-figure-code'))!;
  expect(code.length).toBe(13);
  expect(await area(page).getAttribute('data-figure-code')).toBe(code);
  const got = (await myFigure(page)).figure;
  expect(got).toEqual(body('female', { hat: 'cap', topColor: 'green', bottomColor: 'black', outfitColor: 'red' }));
  expect(got.topColor, 'not the "blue" sent before').not.toBe('blue');
  await evidence(page, 'TC-068', 2);
  // 3. "Màu tóc: Nâu", then back to "Đen"
  await radio(page, 'Màu tóc: Nâu').click();
  await expect(dirtyLine(page)).toBeVisible();
  await radio(page, 'Màu tóc: Đen').click();
  await expect(dirtyLine(page)).toHaveCount(0);
  await expect(saveBtn(page)).toBeDisabled();
});
