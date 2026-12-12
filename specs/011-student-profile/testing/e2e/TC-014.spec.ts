import { expect, test } from '@playwright/test';
import {
  S09, S10, closeAll, cropColour, cropper, curriculum, ensureFixtures, evidence, headerPhoto, hvPage, imageInfo, jpegMarkers, myProfile,
  deadline, newClass, newGv, openSheet, pick, student, submit, zoomSlider,
} from './part-a';

test.afterEach(closeAll);

test('[011:AC-5.2] [011:AC-5.3] [011:AC-14.5] [011:AC-14.6] [011:NFR-2] [011:NFR-3] [011:NFR-4] TC-014 avatar: upright 1:1 round crop, drag + zoom 2×, saved ≤ 5 s, 256 px ≤ 30 KB without EXIF / GPS, classmate sees it', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-014 HSK1-K12', -1);
  // S09 lists only HVs with a score: one set with a Hạn nộp, both submitted
  await deadline(gv.page, k12.id, cur.sets[0]![0]!);
  const { page } = await hvPage(browser, hv1.id);
  const b = await hvPage(browser, hv2.id);
  await submit(page, k12.id, cur.sets[0]![0]!, 7, 10);
  await submit(b.page, k12.id, cur.sets[0]![0]!, 9, 10);
  await page.goto(S10);
  await ensureFixtures(page);
  const before = await headerPhoto(page, 'avatar');
  expect(before, 'default avatar before').toBeNull();

  // 1. "Đổi ảnh đại diện" → pick avatar-4mb.jpg (EXIF orientation 6 + GPS; stored pixels: red top, blue bottom)
  await openSheet(page, 'avatar');
  await pick(page, 'avatar-4mb.jpg');
  const dlg = cropper(page, 'avatar');
  await expect(dlg).toBeVisible({ timeout: 15_000 });
  const frame = dlg.getByRole('group', { name: /^Vùng cắt ảnh\./ });
  const fb = (await frame.boundingBox())!;
  expect(Math.abs(fb.width - fb.height), '1:1 frame').toBeLessThanOrEqual(1);
  const mask = await dlg.locator('.crop-mask').evaluate((e) => getComputedStyle(e).borderRadius);
  expect(mask, 'round preview').toMatch(/50%|9999px|999px/);
  // turned upright from the orientation tag: rotate 90° clockwise → blue on the left, red on the right
  const left = await cropColour(page, 0.05, 0.3, 0.3, 0.4);
  const right = await cropColour(page, 0.65, 0.3, 0.3, 0.4);
  expect(left[2], 'left half blue (upright)').toBeGreaterThan(left[0] + 60);
  expect(right[0], 'right half red (upright)').toBeGreaterThan(right[2] + 60);
  await evidence(page, 'TC-014', 1);

  // 2. zoom 2×, drag the area (towards the blue side), "Lưu"
  await zoomSlider(page).fill('2');
  await expect(dlg.getByText('2.0×')).toBeVisible();
  await page.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2);
  await page.mouse.down();
  await page.mouse.move(fb.x + fb.width / 2 + 60, fb.y + fb.height / 2, { steps: 6 });
  await page.mouse.move(fb.x + fb.width / 2 + 160, fb.y + fb.height / 2, { steps: 6 });
  await page.mouse.up();
  const dragged = await cropColour(page, 0.1, 0.1, 0.8, 0.8);
  expect(dragged[2], 'after the drag the frame shows the blue side').toBeGreaterThan(dragged[0]);
  await evidence(page, 'TC-014', 2);
  const t0 = Date.now();
  await dlg.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect(page.getByText('Đã cập nhật ảnh đại diện.', { exact: true })).toBeVisible({ timeout: 12_000 });
  await expect.poll(() => headerPhoto(page, 'avatar'), { timeout: 12_000 }).not.toBeNull();
  await expect(page.locator('[data-screen="S10"] .pf-av img').first()).toBeVisible();
  await page.waitForFunction(() => {
    const i = document.querySelector('[data-screen="S10"] .pf-av img') as HTMLImageElement | null;
    return !!i && i.complete && i.naturalWidth > 0;
  });
  const elapsed = Date.now() - t0;
  console.log(`[TC-014] "Lưu" → new avatar shown: ${elapsed} ms`);
  expect(elapsed, 'from "Lưu" to the new photo ≤ 5 s').toBeLessThanOrEqual(5000);
  await evidence(page, 'TC-014', 3);

  // 3. the saved photo: the cropped area, 256 px square, ≤ 30 KB, no EXIF / GPS (no APP1)
  const url = (await myProfile(page)).avatar.url as string;
  const res = await page.request.get(url);
  expect(res.status()).toBe(200);
  const bytes = Buffer.from(await res.body());
  console.log(`[TC-014] stored avatar ${bytes.length} B, markers ${jpegMarkers(bytes).join(',')}`);
  expect(bytes.length, '≤ 30 KB').toBeLessThanOrEqual(30 * 1024);
  expect(jpegMarkers(bytes), 'no APP1 (EXIF / GPS)').not.toContain('E1');
  expect(bytes.includes(Buffer.from('Exif')), 'no "Exif"').toBe(false);
  expect(bytes.includes(Buffer.from('QA-Camera')) || bytes.includes(Buffer.from('QA-Phone')), 'no camera data').toBe(false);
  const info = await imageInfo(page, url, [0.1, 0.1, 0.8, 0.8]);
  expect([info.width, info.height]).toEqual([256, 256]);
  expect(info.colour[2], 'stored = the chosen (blue) area').toBeGreaterThan(info.colour[0]);

  // 4. hv2 reloads S09 of K12: the new photo beside "Học viên Một"
  await b.page.goto(S09(k12.id));
  const fileId = /profile-photos\/([^?]+)/.exec(url)![1]!;
  const row = b.page.locator('li, .rk-pod, .rk-lrow, a', { hasText: 'Học viên Một' }).filter({ has: b.page.locator(`img[src*="${fileId}"]`) });
  await expect(row.first()).toBeVisible({ timeout: 15_000 });
  await evidence(b.page, 'TC-014', 4);
});
