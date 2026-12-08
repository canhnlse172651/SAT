import { expect, test } from '@playwright/test';
import { call, channelIcon, city, closeOpened, evidence, inviteBox, MAP, onlineButton, openCity, pageCid, playersDialog, state } from './helpers';

test.afterEach(closeOpened);

test('[020:AC-11.4] TC-074 (V26-96) a browser without 3D gets the 3D error screen on S26 and no part of the city: B does not see A, an invitation to A is refused', async ({ browser }) => {
  test.setTimeout(180_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích'], [{ noWebGL: true }, {}]);
  await openCity(b!.page);
  const bCid = await pageCid(b!.page);
  // 1. A opens S26 without WebGL
  await a!.page.goto(MAP);
  const err = a!.page.locator('[data-scene3d="error"]');
  await expect(err).toBeVisible({ timeout: 30_000 });
  await expect(err.getByText('Không tải được hình 3D')).toBeVisible();
  await expect(err.getByRole('button', { name: 'Về trang chủ' }).or(err.getByRole('link', { name: 'Về trang chủ' }))).toBeVisible();
  await expect(a!.page.locator('.city-layer')).toHaveCount(0);
  await expect(a!.page.locator('[data-city]')).toHaveCount(0);
  await evidence(a!.page, 'TC-074', 1);
  // 2. B: "Đang online: 1", list empty, no A in players; an invitation to A is refused and never reaches A
  await a!.page.waitForTimeout(2000);
  await expect(onlineButton(b!.page)).toHaveText(/Đang online: 1/);
  expect(((await state(b!.page)).players ?? []).map((p: any) => p.id)).not.toContain(a!.id);
  await onlineButton(b!.page).click();
  await expect(playersDialog(b!.page).getByText('Chưa có ai khác trong thành phố.')).toBeVisible();
  await expect(playersDialog(b!.page).locator(`[data-player="${a!.id}"]`)).toHaveCount(0);
  await evidence(b!.page, 'TC-074', 2);
  const r = await call(b!.page, 'POST', '/api/city/invites', { cid: bCid, to: a!.id });
  console.log('TC-074 invite', r.status, JSON.stringify(r.body));
  expect(r.status).toBeGreaterThanOrEqual(400);
  await a!.page.waitForTimeout(1500);
  await expect(inviteBox(a!.page)).toHaveCount(0);
  // 3. nothing of the city on A
  await expect(onlineButton(a!.page)).toHaveCount(0);
  await expect(a!.page.getByRole('button', { name: /Đang online/ })).toHaveCount(0);
  await expect(channelIcon(a!.page)).toHaveCount(0);
  await expect(a!.page.getByRole('button', { name: /Kênh chung/ })).toHaveCount(0);
  await expect(a!.page.getByRole('button', { name: /Trò chuyện/ })).toHaveCount(0);
  await expect(playersDialog(a!.page)).toHaveCount(0);
});
