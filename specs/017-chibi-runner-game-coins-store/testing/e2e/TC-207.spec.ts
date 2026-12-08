import { expect, test } from '@playwright/test';
import { closeOpened, evidence, expectScene3dError, newHv, openLobby, playButton, presetChunkReload, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.11] TC-207 "Về trang chủ" của màn hình lỗi 3D mở S01 (chuột và bàn phím)', async ({ browser }) => {
  test.setTimeout(120_000);
  // (a) màn hình lỗi 3D của S23 như TC-205 — chuột
  const a = await newHv(browser);
  await presetChunkReload(a.page);
  await a.page.route('**/runner-scene*.js', (r) => r.abort());
  await openLobby(a.page);
  await playButton(a.page).click();
  const errA = await expectScene3dError(a.page, 20_000);
  await errA.getByRole('button', { name: 'Về trang chủ' }).or(errA.getByRole('link', { name: 'Về trang chủ' })).first().click();
  await expect(a.page).toHaveURL(/\/hv$/, { timeout: 15_000 });
  await expect(a.page.getByRole('heading', { name: /Lớp của tôi/ }).first()).toBeVisible({ timeout: 15_000 });
  await expect(a.page.getByRole('navigation', { name: 'Thanh tab' })).toBeVisible();
  await evidence(a.page, 'TC-207', 1);
  // (b) WebGL tắt, S24 mở từ S09 như TC-185 — Tab tới "Về trang chủ", Enter
  const b = await newHv(browser, { noWebGL: true });
  await wallet(b.page, { balance: 1250 });
  await b.page.goto('/hv/xep-hang');
  await b.page.getByRole('link', { name: 'Cửa hàng' }).or(b.page.getByRole('button', { name: 'Cửa hàng' })).first().click();
  await expect(b.page).toHaveURL(/\/tu-hoc\/cua-hang$/, { timeout: 20_000 });
  await expectScene3dError(b.page);
  let found = false;
  for (let k = 0; k < 20 && !found; k++) {
    await b.page.keyboard.press('Tab');
    found = await b.page.evaluate(() => (document.activeElement as HTMLElement | null)?.innerText?.trim() === 'Về trang chủ');
  }
  expect(found, 'Tab tới "Về trang chủ"').toBe(true);
  await b.page.keyboard.press('Enter');
  await expect(b.page).toHaveURL(/\/hv$/, { timeout: 15_000 });
  await expect(b.page.getByRole('heading', { name: /Lớp của tôi/ }).first()).toBeVisible({ timeout: 15_000 });
  await expect(b.page.getByRole('navigation', { name: 'Thanh tab' })).toBeVisible();
  await evidence(b.page, 'TC-207', 2);
});
