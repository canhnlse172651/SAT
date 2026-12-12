/* eslint-disable @typescript-eslint/no-explicit-any */
// V26-105 (2026-12-09): "Quay lại" of S26 opened by "Đến Cửa hàng" → S10 with "Nhân vật của tôi" open, the saved figure chosen.
import { type Page, expect, test } from '@playwright/test';
import {
  PHONE, WARDROBE, api, bodyPoint, bringIntoView, chooseToStore, closeExtra, closeOpened, evidence, expectError3d, newPage,
  storeWalkHv, village, waitArrived, waitMapShown, wardrobe,
} from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

/**
 * The figure the dialog's preview shows: alt text + encoded code of the 3D preview; without WebGL the preview is the list of
 * choices (.fg-list), read as the figure.
 */
async function shown(page: Page) {
  const el = wardrobe(page).locator('[data-figure], .fg-list').first();
  await expect(el).toBeAttached({ timeout: 20_000 });
  if (await el.evaluate((e) => e.classList.contains('fg-list'))) return { figure: (await el.innerText()).replace(/\s+/g, ' '), code: null };
  return { figure: await el.getAttribute('data-figure'), code: await el.getAttribute('data-figure-code') };
}
/** Back on S10: the dialog open, the saved figure X chosen, no unsaved change. */
async function backOnS10(page: Page, x: { figure: string | null; code: string | null }, what: string) {
  await expect(page, `${what}: S10 with the dialog`).toHaveURL(/\/hv\/ho-so\?hop=nhan-vat$/, { timeout: 15_000 });
  await expect(wardrobe(page), `${what}: "Nhân vật của tôi" open`).toBeVisible({ timeout: 20_000 });
  await expect.poll(async () => (await shown(page)).figure, { timeout: 10_000 }).toBe(x.figure);
  expect((await shown(page)).code, `${what}: data-figure-code = X`).toBe(x.code);
  await expect(wardrobe(page).getByRole('button', { name: 'Lưu', exact: true }), `${what}: "Lưu" off`).toBeDisabled();
  await expect(wardrobe(page).getByText('Có thay đổi chưa lưu'), `${what}: no unsaved line`).toHaveCount(0);
}
const back = (page: Page) => page.getByRole('button', { name: 'Quay lại' }).first().click();

test('[019:AC-18.3] TC-124 "Quay lại" of S26 opened by "Đến Cửa hàng" returns to S10 with "Nhân vật của tôi" open and the saved figure', async ({ browser }) => {
  test.setTimeout(420_000);
  const hv = await storeWalkHv(browser, { viewport: PHONE });
  const { page } = hv;
  await page.goto(WARDROBE);
  const x = await shown(page);
  console.log('[TC-124] X =', JSON.stringify(x));
  expect(x.figure).toBeTruthy();

  // 1. "Quay lại" while the chibi walks
  await chooseToStore(page);
  await waitMapShown(page);
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 10_000 }).toBe(true);
  await back(page);
  await backOnS10(page, x, '1 (walking)');
  await evidence(page, 'TC-124', 'walking');

  // 2. after the arrival
  await chooseToStore(page);
  await waitMapShown(page);
  await waitArrived(page);
  await back(page);
  await backOnS10(page, x, '2 (arrived)');

  // 3. arrival → "Cửa hàng" (S24) → "Quay lại" of S24 (S26) → "Quay lại" of S26
  await chooseToStore(page);
  await waitMapShown(page);
  await waitArrived(page);
  await bringIntoView(page, 'store');
  const [px, py] = await bodyPoint(page, 'store');
  await page.mouse.click(px, py);
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 10_000 });
  await page.waitForTimeout(1500);
  await back(page);
  await expect(page, '3: "Quay lại" of S24 → S26 first').toHaveURL(/\/giai-tri$/, { timeout: 10_000 });
  await waitMapShown(page);
  await back(page);
  await backOnS10(page, x, '3 (via S24)');
  await evidence(page, 'TC-124', 'via-S24');

  // 4. without WebGL: the 3D error screen → "Quay lại"
  const n = await newPage(browser, { viewport: PHONE, noWebGL: true });
  await api(n.page, 'POST', '/api/dev/session', { role: 'HV', userId: hv.id }, 201);
  // X as this device shows it (no 3D preview: the list of choices)
  await n.page.goto(WARDROBE);
  const x2 = await shown(n.page);
  console.log('[TC-124] X without WebGL =', JSON.stringify(x2));
  expect(x2.figure).toContain('Nữ');
  await chooseToStore(n.page);
  await expectError3d(n.page, 15_000);
  await back(n.page);
  await backOnS10(n.page, x2, '4 (3D error)');
  await evidence(n.page, 'TC-124', 'error');
});
