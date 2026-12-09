import { expect, test } from '@playwright/test';
import { closeAll, cropper, ensureFixtures, evidence, headerPhoto, hvPage, myProfile, newGv, openSheet, pick, savePhoto, student } from './part-a';

test.afterEach(closeAll);

test('[011:AC-5.4] TC-017 "Hủy" in the cropper or leaving S10 saves nothing; photo A stays', async ({ browser }) => {
  test.setTimeout(180_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const { page } = await hvPage(browser, hv1.id);
  await page.goto('/hv');
  await ensureFixtures(page);
  expect((await savePhoto(page, 'avatar', '#1f77b4')).status).toBe(201);
  const a = (await myProfile(page)).avatar;
  await page.getByRole('link', { name: 'Tài khoản', exact: true }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so$/);
  await expect.poll(() => headerPhoto(page, 'avatar')).toBe(a.url);

  // 1. another photo, cropper, "Hủy"
  await openSheet(page, 'avatar');
  await pick(page, 'cover-2400x1200.png');
  await expect(cropper(page, 'avatar')).toBeVisible({ timeout: 15_000 });
  await cropper(page, 'avatar').getByRole('button', { name: 'Hủy', exact: true }).click();
  await expect(cropper(page, 'avatar')).toHaveCount(0);
  await page.keyboard.press('Escape');
  expect(await headerPhoto(page, 'avatar')).toBe(a.url);
  expect((await myProfile(page)).avatar).toEqual(a);
  await evidence(page, 'TC-017', 1);

  // 2. again, then go to S01 (browser Back) while the cropper is open
  await openSheet(page, 'avatar');
  await pick(page, 'cover-2400x1200.png');
  await expect(cropper(page, 'avatar')).toBeVisible({ timeout: 15_000 });
  await page.goBack();
  await expect(page).toHaveURL(/\/hv$/);
  await expect(cropper(page, 'avatar')).toHaveCount(0);
  await evidence(page, 'TC-017', 2);
  expect((await myProfile(page)).avatar, 'no save: same photo, same updatedAt').toEqual(a);
  await page.getByRole('link', { name: 'Tài khoản', exact: true }).click();
  await expect.poll(() => headerPhoto(page, 'avatar')).toBe(a.url);
});
