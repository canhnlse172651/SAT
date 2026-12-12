import { expect, test } from '@playwright/test';
import { PICKER_LINE, S10, closeAll, evidence, hvPage, newGv, openSheet, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-5.1] [011:AC-15.4] TC-013 camera buttons open "Đổi ảnh đại diện" / "Đổi ảnh bìa" sheets; no "Gỡ …" with the default photo', async ({ browser }) => {
  test.setTimeout(120_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const { page } = await hvPage(browser, hv1.id);
  await page.goto(S10);
  for (const [kind, title, remove, capture] of [
    ['avatar', 'Đổi ảnh đại diện', 'Gỡ ảnh đại diện', 'user'],
    ['cover', 'Đổi ảnh bìa', 'Gỡ ảnh bìa', 'environment'],
  ] as const) {
    // 1. / 2. the camera button opens the sheet of the same name
    const sheet = await openSheet(page, kind);
    await expect(sheet.getByText(PICKER_LINE, { exact: true })).toBeVisible();
    await expect(sheet.getByRole('button', { name: 'Chọn ảnh từ thiết bị' })).toBeVisible();
    await expect(sheet.getByRole('button', { name: 'Chụp ảnh' })).toBeVisible();
    // the two file inputs: any image file, and the phone camera
    const files = sheet.getByLabel('Chọn ảnh từ thiết bị', { exact: true });
    await expect(files).toHaveAttribute('accept', 'image/jpeg,image/png,image/webp');
    await expect(sheet.getByLabel('Chụp ảnh', { exact: true })).toHaveAttribute('capture', capture);
    await expect(sheet.getByRole('button', { name: remove })).toHaveCount(0);
    await expect(sheet.getByText(remove)).toHaveCount(0);
    await evidence(page, 'TC-013', kind);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: title })).toHaveCount(0);
  }
});
