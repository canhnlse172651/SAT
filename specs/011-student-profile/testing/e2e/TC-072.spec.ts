// A legacy 10-character figure (no skin colour) is shown with "Màu da: Sáng" everywhere and is not counted as a change.
import { expect, test } from '@playwright/test';
import { api } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv, wardrobe } from './helpers';
import {
  area, closeBtn, dirtyLine, drawableOf, drawn, fig, k12, openBtn, preview, radio, saveBtn, stageCodes,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-19.2] [011:AC-16.7] TC-072 a legacy figure without skin colour: "Sáng" everywhere, no forced save', async ({ browser }) => {
  test.setTimeout(240_000);
  const hv1 = await newHv(browser, { viewport: PHONE });
  const hv2 = await newHv(browser, { viewport: PHONE });
  const cls = await k12(browser, 'TC-072', [hv1.id, hv2.id]);
  const page = hv1.page;
  const CODE = '0001050000';
  await api(page, 'POST', '/api/dev/profile/figure', { userId: hv1.id, code: CODE }, 204);
  await api(page, 'POST', '/api/dev/profile/convert-figures');
  // 1. S10
  await page.goto(S10);
  await drawn(area(page));
  expect(await fig(area(page))).toContain('Màu da: Sáng');
  // 2. the dialog
  await openBtn(page).click();
  await drawn(preview(page));
  await expect(radio(page, 'Màu da: Sáng')).toBeChecked();
  await expect(saveBtn(page)).toBeDisabled();
  await expect(dirtyLine(page)).toHaveCount(0);
  await evidence(page, 'TC-072', 2);
  // 3. close (no question)
  await closeBtn(page).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  await expect(wardrobe(page)).toHaveCount(0);
  // 4. S09 (hv2 and hv1) and the game
  const codes = (await stageCodes(hv2.page, cls.id)).filter((c) => c !== '-');
  expect(codes).toHaveLength(1);
  expect(drawableOf(codes[0]!).skin, 'S09: Sáng').toBe('light');
  const game = await api<any>(page, 'GET', '/api/game');
  expect(drawableOf(game.figure).skin, 'game: Sáng').toBe('light');
  await page.goto('/tu-hoc/tro-choi');
  await page.waitForTimeout(3000);
  await evidence(page, 'TC-072', '4-game');
  // the stored code is still the 10-character one
  expect((await api<any>(page, 'GET', `/api/dev/profile/${hv1.id}`)).figure).toBe(CODE);
});
