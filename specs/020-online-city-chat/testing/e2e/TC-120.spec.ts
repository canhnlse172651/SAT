import { expect, test } from '@playwright/test';
import { api, card, city, closeOpened, evidence, nameTag, openCity, player, uid } from './helpers';
import { curriculum, newClass, profileBox, savePhoto, tapBody, waitProfile } from './profile-helpers';

test.afterEach(closeOpened);

test('[020:AC-16.3] TC-120 the "Hồ sơ" box shows B\'s cover, avatar, Họ tên and "Đang học: {3 newest} +1 lớp" (no upcoming / ended / left class), even without a shared class; C: default photos and "Chưa có lớp đang học"; no 3D chibi', async ({ browser }) => {
  test.setTimeout(300_000);
  const bName = 'Phan Thị Bích';
  const cName = 'Đỗ Cường';
  const { g, hvs: [a, b, c] } = await city(browser, ['Trần An', bName, cName]);
  // preconditions: B has an avatar and a cover (011 S10 upload), A and C have none
  await savePhoto(b!.page, 'avatar', '#1f6f8b');
  await savePhoto(b!.page, 'cover', '#8e44ad');
  // B: 4 classes Đang học (different start days), 1 Sắp bắt đầu, 1 Đã kết thúc, 1 left; A in no class with B
  const tag = uid().slice(-4);
  const cur = await curriculum(g.page, `TC-120 GT ${tag}`);
  const active: string[] = [];
  for (const d of [1, 2, 3, 4]) active.push((await newClass(g.page, cur, [b!.id], `Lớp ĐH${d} ${tag}`, -d)).name);
  await newClass(g.page, cur, [b!.id], `Lớp SBĐ ${tag}`, 3);
  const ended = await newClass(g.page, cur, [b!.id], `Lớp KT ${tag}`, -6);
  await api(g.page, 'POST', `/api/classes/${ended.id}/end`);
  const left = await newClass(g.page, cur, [b!.id], `Lớp RỜI ${tag}`, -7);
  await api(g.page, 'DELETE', `/api/classes/${left.id}/students/${b!.id}`, undefined, 204);
  const aClass = await newClass(g.page, cur, [a!.id], `Lớp của A ${tag}`, -1);
  void aClass;

  const photos: { url: string; status: number }[] = [];
  a!.page.on('response', (r) => {
    if (r.url().includes('/api/profile-photos/')) photos.push({ url: r.url(), status: r.status() });
  });
  // A and B at the spawn; C joins before step 3 (three chibis on one spot hide each other's body: C is then tapped by name)
  for (const hv of [a!, b!]) await openCity(hv.page);
  await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);

  // 1. – 2. A opens B's "Hồ sơ"
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id, 'ok', 2000);
  const box = card(a!.page, bName);
  await expect(profileBox(a!.page)).toBeVisible();
  await expect(box.locator('.city-profile__label')).toHaveText('Hồ sơ');
  await expect(box.getByRole('heading', { name: bName })).toBeVisible();
  const cover = box.getByRole('img', { name: `Ảnh bìa của ${bName}` });
  await expect(cover).toBeVisible();
  expect(await cover.evaluate((el) => el.tagName)).toBe('IMG');
  await expect.poll(() => cover.evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)).toBe(true);
  const avatarImg = box.locator('.city-profile__avatar img');
  await expect(box.getByRole('img', { name: `Ảnh đại diện của ${bName}` })).toBeVisible();
  await expect(avatarImg).toHaveCount(1);
  await expect.poll(() => avatarImg.evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)).toBe(true);
  await expect.poll(() => photos.length).toBeGreaterThanOrEqual(2);
  expect(photos.every((p) => p.status === 200), JSON.stringify(photos)).toBe(true);
  const expected = `Đang học: ${active.slice(0, 3).join(' · ')} +1 lớp`;
  await expect(box.locator('.city-profile__line')).toHaveText(expected);
  for (const no of ['SBĐ', 'KT', 'RỜI', 'ĐH4']) await expect(box.getByText(`Lớp ${no} ${tag}`)).toHaveCount(0);
  await expect(profileBox(a!.page).locator('canvas')).toHaveCount(0);
  await evidence(a!.page, 'TC-120', 'B');

  // 3. close, open C's
  await box.getByRole('button', { name: 'Đóng' }).last().click();
  await expect(profileBox(a!.page)).toHaveCount(0);
  await openCity(c!.page);
  await expect.poll(async () => (await player(a!.page, c!.id))?.near, { timeout: 10_000 }).toBe(true);
  await nameTag(a!.page, cName).click();
  await waitProfile(a!.page, c!.id, 'ok', 2000);
  const boxC = card(a!.page, cName);
  await expect(boxC.getByRole('img', { name: `Ảnh bìa của ${cName}` })).toBeVisible();
  expect(await boxC.getByRole('img', { name: `Ảnh bìa của ${cName}` }).evaluate((el) => el.className)).toContain('city-profile__cover-default');
  await expect(boxC.locator('.city-profile__avatar img')).toHaveCount(0);
  await expect(boxC.locator('.city-profile__avatar .avatar')).toHaveText(/^[A-ZĐ]{1,2}$/);
  await expect(boxC.locator('.city-profile__line')).toHaveText('Chưa có lớp đang học');
  await expect(profileBox(a!.page).locator('canvas')).toHaveCount(0);
  await evidence(a!.page, 'TC-120', 'C');
});
