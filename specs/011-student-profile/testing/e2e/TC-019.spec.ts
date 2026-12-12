import { expect, test } from '@playwright/test';
import { S10, closeAll, cropColour, cropper, ensureFixtures, evidence, hvPage, imageInfo, myProfile, newGv, openSheet, pick, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-6.1] [011:AC-6.4] [011:AC-6.5] TC-019 a PDF named .jpg, a broken JPEG refused; an animated WebP is cropped and saved as its first frame', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const { page } = await hvPage(browser, hv1.id);
  await page.goto(S10);
  await ensureFixtures(page);
  const sheet = await openSheet(page, 'avatar');
  // 1. fake.jpg (a PDF)
  await pick(page, 'fake.jpg');
  await expect(sheet.getByRole('alert')).toHaveText('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.');
  await expect(cropper(page, 'avatar')).toHaveCount(0);
  await evidence(page, 'TC-019', 1);
  // 2. broken.jpg
  await pick(page, 'broken.jpg');
  await expect(sheet.getByRole('alert')).toHaveText('Không đọc được ảnh này. Vui lòng chọn ảnh khác.');
  await expect(cropper(page, 'avatar')).toHaveCount(0);
  await evidence(page, 'TC-019', 2);
  // 3. anim.webp (frame 1 red, frame 2 green) → cropper shows frame 1 → "Lưu" → a still image of frame 1
  await pick(page, 'anim.webp');
  const dlg = cropper(page, 'avatar');
  await expect(dlg).toBeVisible({ timeout: 15_000 });
  const c1 = await cropColour(page, 0.2, 0.2, 0.6, 0.6);
  await page.waitForTimeout(1200); // longer than one frame (500 ms): the cropper still shows frame 1
  const c2 = await cropColour(page, 0.2, 0.2, 0.6, 0.6);
  console.log(`[TC-019] cropper colour ${c1.map(Math.round)} → ${c2.map(Math.round)}`);
  for (const c of [c1, c2]) expect(c[0], 'frame 1 (red)').toBeGreaterThan(c[1] + 80);
  await evidence(page, 'TC-019', 3);
  await dlg.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect(page.getByText('Đã cập nhật ảnh đại diện.', { exact: true })).toBeVisible({ timeout: 12_000 });
  const url = (await myProfile(page)).avatar.url as string;
  const info = await imageInfo(page, url, [0.2, 0.2, 0.6, 0.6]);
  console.log(`[TC-019] stored ${info.type} ${info.width}×${info.height} colour ${info.colour.map(Math.round)}`);
  expect(info.type, 'a still image').toBe('image/jpeg');
  expect(info.colour[0], 'frame 1 (red)').toBeGreaterThan(info.colour[1] + 80);
  await evidence(page, 'TC-019', 4);
});
