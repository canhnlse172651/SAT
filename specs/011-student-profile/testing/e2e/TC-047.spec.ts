// "Đặt lại mặc định": confirmation, cancel, reset (owned items kept); S09 shows the default; the GV has no figure action.
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own, wardrobe } from './helpers';
import {
  CONFIRM_RESET, DEFAULT_ALT, RESET_DONE, area, body, dirtyLine, fig, k12, myFigure, myItems, openDialog, preview, radio,
  resetBtn, saveFigure, stageCodes, tile,
} from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-17.2] [011:AC-17.3] [011:AC-18.2] TC-047 "Đặt lại mặc định": cancel, confirm, items kept, S09 default, nothing for the GV', async ({ browser }) => {
  test.setTimeout(240_000);
  const hv1 = await newHv(browser, { viewport: PHONE });
  const hv2 = await newHv(browser, { viewport: PHONE });
  const cls = await k12(browser, 'TC-047', [hv1.id, hv2.id]);
  const page = hv1.page;
  await own(page, ['hat:crown']);
  await saveFigure(page, body('female', { hat: 'crown', hair: 'bun' }));
  const saved = await myFigure(page);
  // hv2 has S09 open before the reset
  const before = await stageCodes(hv2.page, cls.id);
  expect(before.filter((c) => c !== '-'), 'S09 draws hv1 before the reset').toHaveLength(1);
  // the dialog with an unsaved change
  await openDialog(page);
  await radio(page, 'Màu tóc: Nâu').click();
  await expect(dirtyLine(page)).toBeVisible();
  const unsaved = await fig(preview(page));
  // 1. "Đặt lại mặc định" → the question → cancel
  await resetBtn(page).click();
  const ask = page.getByRole('alertdialog').or(page.getByRole('dialog', { name: 'Đặt lại mặc định' }));
  await expect(ask.getByText(CONFIRM_RESET, { exact: true })).toBeVisible();
  await evidence(page, 'TC-047', 1);
  await ask.getByRole('button', { name: /^Hủy/ }).click();
  await expect(ask).toHaveCount(0);
  await expect(preview(page)).toHaveAttribute('data-figure', unsaved!);
  await expect(dirtyLine(page)).toBeVisible();
  expect(await myFigure(page), '1: nothing changed').toEqual(saved);
  // 2. again → "Đặt lại"
  await resetBtn(page).click();
  await ask.getByRole('button', { name: 'Đặt lại', exact: true }).click();
  await expect(page.getByText(RESET_DONE, { exact: true })).toBeVisible();
  await expect(preview(page)).toHaveAttribute('data-figure', DEFAULT_ALT);
  await expect(area(page)).toHaveAttribute('data-figure', DEFAULT_ALT);
  await expect(dirtyLine(page)).toHaveCount(0);
  await expect(resetBtn(page)).toBeDisabled();
  await expect(wardrobe(page)).toBeVisible();
  await expect(tile(page, 'Vương miện')).toBeVisible();
  expect(await myItems(page)).toContain('hat:crown');
  expect((await myFigure(page)).figure).toBeNull();
  await evidence(page, 'TC-047', 2);
  // 3. hv2 "Làm mới" on S09 → default figure for hv1
  await hv2.page.getByRole('button', { name: 'Làm mới' }).click();
  await expect.poll(async () => (await stageCodes(hv2.page, cls.id, false)).every((c) => c === '-'), { timeout: 15_000 }).toBe(true);
  await evidence(hv2.page, 'TC-047', 3);
  // 4. GV: no action to see / edit / reset a figure on T11, T04
  for (const path of ['/gv/hoc-vien', `/gv/lop-hoc/${cls.id}`]) {
    await cls.gv.goto(path);
    await cls.gv.waitForLoadState('networkidle');
    await expect(cls.gv.getByRole('button', { name: /nhân vật/i }), path).toHaveCount(0);
    await expect(cls.gv.getByRole('link', { name: /nhân vật/i }), path).toHaveCount(0);
    await expect(cls.gv.getByRole('menuitem', { name: /nhân vật/i }), path).toHaveCount(0);
    await expect(cls.gv.getByText(/nhân vật/i), path).toHaveCount(0);
  }
  // the students' row menu on T11 (if any) has no figure action either
  await cls.gv.goto('/gv/hoc-vien');
  const more = cls.gv.getByRole('button', { name: /Thao tác|Tùy chọn|Thêm/ }).first();
  if (await more.count()) {
    await more.click();
    await expect(cls.gv.getByText(/nhân vật/i)).toHaveCount(0);
  }
  await evidence(cls.gv, 'TC-047', 4);
});
