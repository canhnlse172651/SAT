import { expect, test } from '@playwright/test';
import { S09, S10, closeAll, curriculum, deadline, evidence, headerPhoto, hvPage, myProfile, newClass, newGv, openSheet, savePhoto, student, submit } from './part-a';

test.afterEach(closeAll);

test('[011:AC-7.1] [011:AC-7.4] [011:AC-14.4] TC-022 the HV removes avatar and cover: confirmation, default photos, no "Gỡ …", old address no longer serves the photo', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const hv2 = await student(gv.page, 'Học viên Hai');
  const cur = await curriculum(gv.page, [1]);
  const k12 = await newClass(gv.page, cur.id, [hv1.id, hv2.id], 'TC-022 HSK1-K12', -1);
  await deadline(gv.page, k12.id, cur.sets[0]![0]!);
  const { page } = await hvPage(browser, hv1.id);
  const b = await hvPage(browser, hv2.id);
  await submit(page, k12.id, cur.sets[0]![0]!, 7, 10);
  await submit(b.page, k12.id, cur.sets[0]![0]!, 9, 10);
  await page.goto(S10);
  expect((await savePhoto(page, 'avatar', '#1f77b4')).status).toBe(201);
  expect((await savePhoto(page, 'cover', '#2ca02c')).status).toBe(201);
  const p0 = await myProfile(page);
  // hv2 has loaded hv1's photo addresses (S09 shows the avatar)
  await b.page.goto(S09(k12.id));
  const avFile = /profile-photos\/([^?]+)/.exec(p0.avatar.url)![1]!;
  await expect(b.page.locator(`img[src*="${avFile}"]`).first()).toBeVisible({ timeout: 15_000 });
  expect((await b.page.request.get(p0.avatar.url)).status()).toBe(200);
  expect((await b.page.request.get(p0.cover.url)).status()).toBe(200);
  await page.reload();
  await expect.poll(() => headerPhoto(page, 'avatar')).toBe(p0.avatar.url);

  // 1. "Đổi ảnh đại diện" → "Gỡ ảnh đại diện" → confirm
  for (const [kind, remove, question, done] of [
    ['avatar', 'Gỡ ảnh đại diện', 'Gỡ ảnh đại diện? Ảnh mặc định sẽ được hiển thị thay thế.', 'Đã gỡ ảnh đại diện.'],
    ['cover', 'Gỡ ảnh bìa', 'Gỡ ảnh bìa? Ảnh mặc định sẽ được hiển thị thay thế.', 'Đã gỡ ảnh bìa.'],
  ] as const) {
    const sheet = await openSheet(page, kind);
    await sheet.getByRole('button', { name: remove }).click();
    const ask = page.getByRole('alertdialog').or(page.getByRole('dialog', { name: remove }));
    await expect(ask.getByText(question, { exact: true })).toBeVisible();
    await evidence(page, 'TC-022', `${kind}-ask`);
    await ask.getByRole('button', { name: 'Gỡ ảnh' }).click();
    await expect(page.getByText(done, { exact: true })).toBeVisible();
    await expect.poll(() => headerPhoto(page, kind)).toBeNull();
    // the sheet no longer offers "Gỡ …"
    const again = await openSheet(page, kind);
    await expect(again.getByRole('button', { name: remove })).toHaveCount(0);
    await page.keyboard.press('Escape');
  }
  // S10 shows the default photos
  const s10 = page.locator('[data-screen="S10"]');
  await expect(s10.locator('.pf-av')).toContainText('HM');
  await expect(s10.locator('.pf-av img')).toHaveCount(0);
  await expect(s10.getByRole('img', { name: 'Ảnh bìa của Học viên Một' })).toHaveClass(/pf-cover__default/);
  await evidence(page, 'TC-022', 1);

  // 3. within 60 s hv2 opens the old addresses again: no photo; S09 shows the default avatar
  const t0 = Date.now();
  await expect.poll(async () => (await b.page.request.get(p0.avatar.url)).status(), { timeout: 60_000 }).not.toBe(200);
  await expect.poll(async () => (await b.page.request.get(p0.cover.url)).status(), { timeout: 60_000 }).not.toBe(200);
  console.log(`[TC-022] old addresses refused after ${Date.now() - t0} ms`);
  const old = await b.page.request.get(p0.avatar.url);
  expect(old.headers()['content-type'] ?? '').not.toMatch(/^image\//);
  await b.page.reload();
  await expect(b.page.getByText('Học viên Một').first()).toBeVisible();
  await expect(b.page.locator(`img[src*="${avFile}"]`)).toHaveCount(0);
  await expect(b.page.locator('main img[src*="profile-photos"]')).toHaveCount(0);
  await evidence(b.page, 'TC-022', 2);
});
