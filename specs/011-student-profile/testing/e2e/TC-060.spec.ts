// Tap a tile to wear it (replacing the group's item), tap the worn tile to take it off (back to the basic outfit).
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, own } from './helpers';
import { body, dirtyLine, fig, openDialog, preview, saveFigure, tile } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.13] [011:AC-16.14] [011:AC-16.4] [011:AC-16.7] TC-060 wearing and taking off items by tapping tiles', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await own(page, ['hat:cap', 'hat:beanie', 'top:hoodie', 'shoes:boots', 'accessory:wings']);
  await saveFigure(page, body('male'));
  await openDialog(page);
  const f = async () => (await fig(preview(page)))!;
  const worn = async (name: string, yes: boolean) => {
    const t = tile(page, name);
    await expect(t, `${name} pressed`).toHaveAttribute('aria-pressed', String(yes));
    if (yes) {
      await expect(t).toHaveAccessibleName(new RegExp(`^${name}, Đang mặc$`));
      await expect(t.locator('.fg-tile__check')).toHaveCount(1);
    } else {
      await expect(t).toHaveAccessibleName(name);
      await expect(t.locator('.fg-tile__check')).toHaveCount(0);
    }
  };
  // 1. Mũ lưỡi trai
  await tile(page, 'Mũ lưỡi trai').click();
  expect(await f()).toContain('Nón: Mũ lưỡi trai');
  await worn('Mũ lưỡi trai', true);
  await expect(dirtyLine(page)).toBeVisible();
  // 2. Mũ len replaces it
  await tile(page, 'Mũ len').click();
  expect(await f()).toContain('Nón: Mũ len');
  await worn('Mũ len', true);
  await worn('Mũ lưỡi trai', false);
  // 3. Mũ len again: off, "Nón: Không"; same as saved → no dirty line
  await tile(page, 'Mũ len').click();
  expect(await f()).toContain('Nón: Không');
  await worn('Mũ len', false);
  await expect(dirtyLine(page)).toHaveCount(0);
  await evidence(page, 'TC-060', 3);
  // 4. Áo hoodie, Bốt, Đôi cánh, then each again
  await tile(page, 'Áo hoodie').click();
  await tile(page, 'Bốt').click();
  await tile(page, 'Đôi cánh').click();
  let now = await f();
  expect(now).toContain('Áo: Áo hoodie');
  expect(now).toContain('Giày dép: Bốt');
  expect(now).toContain('Phụ kiện: Đôi cánh');
  for (const n of ['Áo hoodie', 'Bốt', 'Đôi cánh']) await worn(n, true);
  await evidence(page, 'TC-060', '4a');
  await tile(page, 'Áo hoodie').click();
  await tile(page, 'Bốt').click();
  await tile(page, 'Đôi cánh').click();
  now = await f();
  expect(now).toContain('Áo: Áo phông');
  expect(now).toContain('Giày dép: Giày thể thao');
  expect(now).toContain('Phụ kiện: Không');
  for (const n of ['Áo hoodie', 'Bốt', 'Đôi cánh']) await worn(n, false);
  await evidence(page, 'TC-060', '4b');
});
