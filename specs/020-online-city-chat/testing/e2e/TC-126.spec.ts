/* eslint-disable @typescript-eslint/no-explicit-any -- QA scripts read page globals */
import { expect, test } from '@playwright/test';
import { blockAsk, card, city, closeOpened, evidence, inviteBox, openCity, player, uid } from './helpers';
import { curriculum, newClass, profileBox, savePhoto, tapBody, waitProfile } from './profile-helpers';

test.afterEach(closeOpened);

test('[020:AC-16.9] TC-126 the profile cannot load (500): the box stays with Họ tên, labels, "Trò chuyện", "Chặn", "Đóng"; "Không tải được hồ sơ." + "Thử lại" (≥ 44 px), default photos, no "Chưa có lớp đang học"; "Thử lại" → "Đang tải hồ sơ…" → B\'s real card', async ({ browser }) => {
  test.setTimeout(240_000);
  const [aName, bName] = ['Trần An', 'Phan Thị Bích'];
  const { g, hvs: [a, b] } = await city(browser, [aName, bName]);
  await savePhoto(b!.page, 'avatar', '#1f6f8b');
  await savePhoto(b!.page, 'cover', '#8e44ad');
  const cls = await newClass(g.page, await curriculum(g.page, `TC-126 GT ${uid()}`), [b!.id], `Lớp TC126 ${uid().slice(-4)}`, -1);
  await openCity(a!.page);
  await openCity(b!.page);
  await expect.poll(async () => (await player(a!.page, b!.id))?.near, { timeout: 10_000 }).toBe(true);
  // A's browser answers B's profile with 500
  const url = `**/api/city/players/${b!.id}/profile`;
  await a!.page.route(url, (r) => r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'INTERNAL', message: 'QA', requestId: 'qa' } }) }));
  const box = card(a!.page, bName);

  // 1. – 2.
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id, 'error', 3000);
  await expect(profileBox(a!.page)).toBeVisible();
  await expect(box.getByRole('heading', { name: bName })).toBeVisible();
  await expect(box.locator('.city-profile__label')).toHaveText('Hồ sơ');
  await expect(box.getByText('Ở gần', { exact: true })).toBeVisible();
  await expect(box.getByText('Không tải được hồ sơ.')).toBeVisible();
  await expect(box.getByText('Chưa có lớp đang học')).toHaveCount(0);
  const retry = box.getByRole('button', { name: 'Thử lại' });
  const rb = (await retry.boundingBox())!;
  console.log('TC-126 "Thử lại"', rb.width, rb.height);
  expect(rb.width).toBeGreaterThanOrEqual(44);
  expect(rb.height).toBeGreaterThanOrEqual(44);
  const cover = box.getByRole('img', { name: `Ảnh bìa của ${bName}` });
  expect(await cover.evaluate((el) => el.className)).toContain('city-profile__cover-default');
  await expect(box.locator('.city-profile__avatar img')).toHaveCount(0);
  await expect(box.getByRole('img', { name: `Ảnh đại diện của ${bName}` })).toBeVisible();
  await evidence(a!.page, 'TC-126', '1-failed');
  // "Chặn" works (cancelled in its confirmation)
  await box.getByRole('button', { name: 'Chặn', exact: true }).click();
  await expect(blockAsk(a!.page, bName)).toBeVisible();
  await blockAsk(a!.page, bName).getByRole('button', { name: 'Hủy' }).click();
  await expect(profileBox(a!.page)).toBeVisible();
  // "Trò chuyện" works: the box closes and B is invited (then A withdraws it)
  await box.getByRole('button', { name: 'Trò chuyện', exact: true }).click();
  await expect(profileBox(a!.page)).toHaveCount(0);
  await expect(a!.page.getByText(`Đang chờ ${bName} đồng ý…`)).toBeVisible();
  await expect(inviteBox(b!.page)).toBeVisible();
  await a!.page.getByRole('button', { name: 'Hủy lời mời' }).click();
  await expect(inviteBox(b!.page)).toHaveCount(0, { timeout: 5000 });
  // "Đóng" works
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id, 'error', 3000);
  await box.getByRole('button', { name: 'Đóng' }).last().click();
  await expect(profileBox(a!.page)).toHaveCount(0);

  // 3. the request is allowed again; "Thử lại" shows "Đang tải hồ sơ…", then B's photos and class line
  await tapBody(a!.page, b!.id);
  await waitProfile(a!.page, b!.id, 'error', 3000);
  await a!.page.unroute(url);
  await a!.page.evaluate(() => {
    const w = window as any;
    w.__lines = [];
    const rec = () => {
      const t = document.querySelector('.city-profile__line')?.textContent?.trim();
      if (t && w.__lines.at(-1) !== t) w.__lines.push(t);
    };
    rec();
    new MutationObserver(rec).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  await box.getByRole('button', { name: 'Thử lại' }).click();
  await waitProfile(a!.page, b!.id, 'ok', 3000);
  await expect(box.locator('.city-profile__line')).toHaveText(`Đang học: ${cls.name}`);
  const lines: string[] = await a!.page.evaluate(() => (window as any).__lines);
  console.log('TC-126 class line over time', JSON.stringify(lines));
  expect(lines).toContain('Đang tải hồ sơ…');
  expect(lines.indexOf('Đang tải hồ sơ…')).toBeLessThan(lines.indexOf(`Đang học: ${cls.name}`));
  const img = box.getByRole('img', { name: `Ảnh bìa của ${bName}` });
  await expect.poll(() => img.evaluate((el) => el.tagName === 'IMG' && (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)).toBe(true);
  await expect.poll(() => box.locator('.city-profile__avatar img').evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)).toBe(true);
  await expect(box.getByText('Không tải được hồ sơ.')).toHaveCount(0);
  await evidence(a!.page, 'TC-126', '3-loaded');
});
