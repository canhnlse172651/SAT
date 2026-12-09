// The dialog on the default figure: preview, "Cơ bản" (only the base choosable), "Trang bị của tôi", buttons, hint line.
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, ownedPart, wardrobe } from './helpers';
import { PICK_BASE, fig, openDialog, preview, previewImg } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.2] [011:AC-16.11] [011:AC-16.22] [011:NFR-10] TC-043 the dialog on the default figure: only "Nhân vật gốc" can be chosen', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  // 1. "Nhân vật của tôi"
  await openDialog(page);
  const dlg = wardrobe(page);
  // 2. top to bottom
  await expect(preview(page)).toHaveAttribute('data-animate', 'true');
  const pbox = (await previewImg(page).boundingBox())!;
  const basic = dlg.getByRole('region', { name: 'Cơ bản' });
  const bbox = (await basic.boundingBox())!;
  expect(pbox.y, 'the preview is on top').toBeLessThan(bbox.y);
  const groups = await basic.getByRole('group').evaluateAll((els) => els.map((e) => e.querySelector('legend')?.textContent?.trim()));
  expect(groups).toEqual(['Nhân vật gốc', 'Màu da', 'Tóc', 'Màu tóc']);
  await expect(dlg.getByRole('group')).toHaveCount(4);
  for (const g of ['Màu áo', 'Màu quần / váy', 'Màu bộ trang phục']) await expect(dlg.getByText(g)).toHaveCount(0);
  const base = basic.getByRole('group', { name: 'Nhân vật gốc' });
  await expect(base.getByRole('radio')).toHaveCount(2);
  await expect(base.getByRole('radio', { name: 'Nam', exact: true })).not.toBeChecked();
  await expect(base.getByRole('radio', { name: 'Nữ', exact: true })).not.toBeChecked();
  await expect(basic.getByRole('group', { name: 'Màu da' }).getByRole('radio')).toHaveCount(6);
  await expect(basic.getByRole('group', { name: 'Tóc', exact: true }).getByRole('radio')).toHaveCount(6);
  await expect(basic.getByRole('group', { name: 'Màu tóc' }).getByRole('radio')).toHaveCount(8);
  await expect(ownedPart(page)).toBeVisible();
  const actions = await dlg.locator('.fg-modal__actions').getByRole('button').allTextContents();
  expect(actions.map((t) => t.trim())).toEqual(['Lưu', 'Hủy thay đổi', 'Đặt lại mặc định', 'Đến Cửa hàng', 'Đóng']);
  await expect(dlg.getByText(PICK_BASE, { exact: true })).toBeVisible();
  // nothing but the base can be chosen: skin, hair, hair colour disabled; no tile (nothing owned)
  const before = await fig(preview(page));
  for (const g of ['Màu da', 'Màu tóc']) for (const r of await basic.getByRole('group', { name: g }).getByRole('radio').all()) await expect(r).toBeDisabled();
  for (const r of await basic.getByRole('group', { name: 'Tóc', exact: true }).getByRole('radio').all()) await expect(r).toBeDisabled();
  await basic.getByRole('radio', { name: 'Màu da: Bánh mật' }).click({ force: true });
  await basic.getByRole('radio', { name: 'Màu tóc: Nâu' }).click({ force: true });
  await basic.getByRole('radio', { name: 'Tóc búi' }).click({ force: true });
  await page.waitForTimeout(400);
  expect(await fig(preview(page)), 'trying skin / hair colour / hair changes nothing').toBe(before);
  await expect(ownedPart(page).locator('button.fg-tile')).toHaveCount(0);
  // 3. alternative text: no item colour
  const alt = (await previewImg(page).getAttribute('aria-label'))!;
  expect(alt).toBe(before);
  expect(alt).not.toMatch(/(Áo phông|Quần short|Giày thể thao) màu/);
  expect(alt.match(/ màu /g) ?? [], 'only the hair has a colour').toHaveLength(1);
  await evidence(page, 'TC-043', 1);
});
