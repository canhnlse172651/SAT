// After the conversion the legacy Nữ figure looks the same on S10, in the dialog (gifted items worn, no change), on S09; S24 shows them owned.
import { expect, test } from '@playwright/test';
import { api } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv, wardrobe } from './helpers';
import {
  area, closeBtn, describeFigure, dirtyLine, drawableOf, drawn, fig, k12, openBtn, preview, saveBtn, stageCodes, tile,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-19.1] [011:AC-19.2] [011:AC-16.24] [011:AC-16.7] TC-071 a converted legacy figure is unchanged everywhere, its gifts worn', async ({ browser }) => {
  test.setTimeout(240_000);
  const hv1 = await newHv(browser, { viewport: PHONE });
  const hv2 = await newHv(browser, { viewport: PHONE });
  const cls = await k12(browser, 'TC-071', [hv1.id, hv2.id]);
  await api(hv1.page, 'POST', '/api/dev/profile/figure', { userId: hv1.id, code: '1303043300' }, 204);
  await api(hv1.page, 'POST', '/api/dev/profile/convert-figures');
  const page = hv1.page;
  // 1. S10
  await page.goto(S10);
  await drawn(area(page));
  const shown = (await fig(area(page)))!;
  expect(shown).toBe('Nhân vật: Nữ, Màu da: Sáng, Tóc dài màu Đen, Nón: Nơ cài tóc, Áo: Áo phông, Quần / Váy: Váy ngắn, Phụ kiện: Không, Giày dép: Giày thể thao');
  await evidence(page, 'TC-071', 1);
  // 2. the dialog
  await openBtn(page).click();
  await drawn(preview(page));
  await expect(preview(page)).toHaveAttribute('data-figure', shown);
  await expect(tile(page, 'Nơ cài tóc')).toHaveAccessibleName('Nơ cài tóc, Đang mặc');
  await expect(tile(page, 'Váy ngắn')).toHaveAccessibleName('Váy ngắn, Đang mặc');
  await expect(dirtyLine(page)).toHaveCount(0);
  await expect(saveBtn(page)).toBeDisabled();
  await evidence(page, 'TC-071', 2);
  // 3. close without a question
  await closeBtn(page).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(wardrobe(page)).toHaveCount(0);
  // 4. hv2: S09 K12 draws the same figure
  const codes = (await stageCodes(hv2.page, cls.id)).filter((c) => c !== '-');
  console.log('[TC-071] S09 codes', codes);
  expect(codes).toHaveLength(1);
  expect(describeFigure(drawableOf(codes[0]!))).toBe(shown);
  await evidence(hv2.page, 'TC-071', 4);
  // 5. S24: both items owned
  await page.goto('/tu-hoc/cua-hang');
  await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const group = (g: string) => page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: g }).click();
  await group('Nón');
  await expect(shelf.getByRole('button', { name: /^Nơ cài tóc, Đã sở hữu/ })).toBeVisible();
  await group('Quần / Váy');
  await expect(shelf.getByRole('button', { name: /^Váy ngắn, Đã sở hữu/ })).toBeVisible();
  await evidence(page, 'TC-071', 5);
});
