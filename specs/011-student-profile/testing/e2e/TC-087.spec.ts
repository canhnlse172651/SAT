// A pre-V26-33 Nam figure wearing two Nữ items is shown without them on S10 and S09; no change in the dialog; items still owned.
import { expect, test } from '@playwright/test';
import { api } from '../../../019-entertainment-village-map/testing/e2e/helpers';
import { PHONE, S10, closeExtra, closeOpened, evidence, newHv, own } from './helpers';
import {
  area, body, describeFigure, dirtyLine, drawableOf, drawn, encodeFigure, fig, k12, myItems, openBtn, preview, saveBtn,
  stageCodes, tileNames,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-19.4] TC-087 Nữ items on an old Nam figure are not drawn anywhere and not counted as a change', async ({ browser }) => {
  test.setTimeout(240_000);
  const hv1 = await newHv(browser, { viewport: PHONE });
  const hv2 = await newHv(browser, { viewport: PHONE });
  const cls = await k12(browser, 'TC-087', [hv1.id, hv2.id]);
  const page = hv1.page;
  await own(page, ['hat:crown', 'bottom:skirt']);
  const old = body('male', { hat: 'crown', bottom: 'skirt' });
  await api(page, 'POST', '/api/dev/profile/figure', { userId: hv1.id, code: encodeFigure(old as never) }, 204);
  const expected = describeFigure({ ...old, hat: 'none', bottom: 'shorts' } as never);
  // 1. S10
  await page.goto(S10);
  await drawn(area(page));
  const shown = (await fig(area(page)))!;
  expect(shown).toBe(expected);
  expect(shown).toContain('Nón: Không');
  expect(shown).toContain('Quần / Váy: Quần short');
  await evidence(page, 'TC-087', 1);
  // 2. hv2's S09
  const codes = (await stageCodes(hv2.page, cls.id)).filter((c) => c !== '-');
  expect(codes).toHaveLength(1);
  expect(describeFigure(drawableOf(codes[0]!))).toBe(expected);
  await evidence(hv2.page, 'TC-087', 2);
  // 3. the dialog
  await openBtn(page).click();
  await drawn(preview(page));
  await expect(dirtyLine(page)).toHaveCount(0);
  await expect(saveBtn(page)).toBeDisabled();
  expect((await tileNames(page)).some((n) => /^(Vương miện|Váy ngắn)/.test(n))).toBe(false);
  await evidence(page, 'TC-087', 3);
  // 4. still owned
  expect(await myItems(page)).toEqual(expect.arrayContaining(['hat:crown', 'bottom:skirt']));
});
