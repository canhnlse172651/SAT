import { expect, test } from '@playwright/test';
import { S10, closeAll, cropper, ensureFixtures, evidence, headerPhoto, hvPage, myProfile, newGv, openSheet, pick, savePhoto, student, zoomSlider } from './part-a';

test.afterEach(closeAll);

test('[011:AC-5.5] [011:AC-5.6] TC-018 slow upload: percentage + "Hủy tải lên", old photo kept; cut network → error, cropper kept; retry without re-picking', async ({ browser }) => {
  test.setTimeout(240_000);
  const gv = await newGv(browser);
  const hv1 = await student(gv.page, 'Học viên Một');
  const { page } = await hvPage(browser, hv1.id);
  await page.goto(S10);
  await ensureFixtures(page);
  expect((await savePhoto(page, 'cover', '#1f77b4')).status).toBe(201); // photo A (cover)
  await page.reload();
  const a = (await myProfile(page)).cover;
  await expect.poll(() => headerPhoto(page, 'cover')).toBe(a.url);
  const cdp = await page.context().newCDPSession(page);
  const net = (o: { offline?: boolean; kbit?: number }) =>
    cdp.send('Network.emulateNetworkConditions', {
      offline: !!o.offline,
      latency: o.kbit ? 40 : 0,
      downloadThroughput: o.kbit ? (o.kbit * 1024) / 8 : -1,
      uploadThroughput: o.kbit ? (o.kbit * 1024) / 8 : -1,
    });

  // a noisy photo → a large cropped cover (a long upload at 256 kbit/s)
  await openSheet(page, 'cover');
  await pick(page, 'avatar-4mb.jpg');
  const dlg = cropper(page, 'cover');
  await expect(dlg).toBeVisible({ timeout: 15_000 });
  await zoomSlider(page).fill('1.5');
  await expect(dlg.getByText('1.5×')).toBeVisible();

  // 1. 256 kbit/s, "Lưu": percentage + "Hủy tải lên"; photo A still shown
  await net({ kbit: 256 });
  await dlg.getByRole('button', { name: 'Lưu', exact: true }).click();
  const progress = dlg.getByRole('status').filter({ hasText: /Đang tải lên \d+%/ });
  await expect(progress).toBeVisible({ timeout: 10_000 });
  await expect(progress.getByRole('button', { name: 'Hủy tải lên' })).toBeVisible();
  await expect.poll(async () => Number(/(\d+)%/.exec(await progress.innerText())?.[1] ?? -1), { timeout: 15_000 }).toBeGreaterThan(0);
  console.log(`[TC-018] progress: ${(await progress.innerText()).replace(/\s+/g, ' ')}`);
  expect(await headerPhoto(page, 'cover'), 'photo A still shown while uploading').toBe(a.url);
  await evidence(page, 'TC-018', 1);

  // 2. "Hủy tải lên": photo A kept
  await progress.getByRole('button', { name: 'Hủy tải lên' }).click();
  await expect(progress).toHaveCount(0);
  await expect(dlg).toBeVisible();
  await page.waitForTimeout(1500);
  expect((await myProfile(page)).cover, 'photo A kept').toEqual(a);
  expect(await headerPhoto(page, 'cover')).toBe(a.url);
  await evidence(page, 'TC-018', 2);

  // 3. "Lưu" again, the connection drops midway (Chrome's offline switch does not stop an upload already under way, so the
  //    upload request is cut off by the browser 2 s after it started — a dropped connection as the page sees it)
  await net({});
  await page.route('**/api/me/profile/photos/cover', async (r) => {
    await new Promise((f) => setTimeout(f, 2000));
    await r.abort('internetdisconnected');
  });
  await dlg.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect(progress).toBeVisible({ timeout: 10_000 });
  await expect(dlg.getByRole('alert')).toHaveText('Không tải được ảnh lên. Vui lòng thử lại.', { timeout: 30_000 });
  await expect(dlg).toBeVisible();
  expect(await zoomSlider(page).inputValue(), 'the chosen area is kept').toBe('1.5');
  await evidence(page, 'TC-018', 3);
  await page.unroute('**/api/me/profile/photos/cover');
  expect((await myProfile(page)).cover, 'photo A kept').toEqual(a);
  expect(await headerPhoto(page, 'cover')).toBe(a.url);

  // 4. network back, "Lưu" (no new file picked)
  await dlg.getByRole('button', { name: 'Lưu', exact: true }).click();
  await expect(page.getByText('Đã cập nhật ảnh bìa.', { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(dlg).toHaveCount(0);
  const b = (await myProfile(page)).cover;
  expect(b.url).not.toBe(a.url);
  await expect.poll(() => headerPhoto(page, 'cover')).toBe(b.url);
  await evidence(page, 'TC-018', 4);
});
