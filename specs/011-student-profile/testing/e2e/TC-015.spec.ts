import { expect, test } from '@playwright/test';
import { S10, closeAll, cropper, ensureFixtures, evidence, headerPhoto, hvPage, imageInfo, myProfile, newGv, openSheet, pick, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-5.2] [011:AC-5.3] [011:AC-6.3] [011:NFR-3] TC-015 cover: too small refused in the sheet; 3:1 crop like the header; saved ≤ 300 KB', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const { page } = await hvPage(browser, hv1.id);
  await page.goto(S10);
  await ensureFixtures(page);

  // 1. "Đổi ảnh bìa" → cover-800x250.png
  const sheet = await openSheet(page, 'cover');
  await pick(page, 'cover-800x250.png');
  await expect(sheet.getByRole('alert')).toHaveText('Ảnh bìa cần tối thiểu 900 × 300 px.');
  await expect(cropper(page, 'cover')).toHaveCount(0);
  await evidence(page, 'TC-015', 1);

  // 2. cover-2400x1200.png → cropper 3:1 with a preview like the S10 header → "Lưu"
  await pick(page, 'cover-2400x1200.png');
  const dlg = cropper(page, 'cover');
  await expect(dlg).toBeVisible({ timeout: 15_000 });
  const fb = (await dlg.getByRole('group', { name: /^Vùng cắt ảnh\./ }).boundingBox())!;
  expect(Math.abs(fb.width / fb.height - 3), '3:1 frame').toBeLessThan(0.05);
  await evidence(page, 'TC-015', 2);
  await dlg.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect(page.getByText('Đã cập nhật ảnh bìa.', { exact: true })).toBeVisible({ timeout: 12_000 });
  await expect.poll(() => headerPhoto(page, 'cover'), { timeout: 12_000 }).not.toBeNull();
  const hb = (await page.locator('[data-screen="S10"] .pf-cover').boundingBox())!;
  console.log(`[TC-015] header cover ${Math.round(hb.width)}×${Math.round(hb.height)}, crop frame ${Math.round(fb.width)}×${Math.round(fb.height)}`);
  const url = (await myProfile(page)).cover.url as string;
  const info = await imageInfo(page, url);
  console.log(`[TC-015] stored cover ${info.width}×${info.height}, ${info.size} B, ${info.type}`);
  expect(info.size, 'cover ≤ 300 KB').toBeLessThanOrEqual(300 * 1024);
  expect(info.width / info.height).toBeCloseTo(3, 2);
  await evidence(page, 'TC-015', 3);
});
