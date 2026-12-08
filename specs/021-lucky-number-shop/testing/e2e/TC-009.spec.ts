import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, label, newHv, openMap, seedHv, waitLoaded } from './helpers';

test.afterEach(closeOpened);

const DESC = 'Chọn số may mắn bằng tiếng Trung, quay số lúc 20:00 mỗi ngày.';

test('[021:AC-2.3] TC-009 the list item "Cửa hàng số may mắn" is the 7th, with its description, opens S28 at once; no 2D card without WebGL', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await seedHv(browser, 2, { viewport: PHONE });
  // 1. S26 3D: the equivalent list
  await openMap(page);
  const ids = await page.locator('ul[aria-label="Công trình trên bản đồ"] .village-label').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.item));
  console.log('list', ids.join(','));
  expect(ids.slice(0, 7)).toEqual(['runner', 'quiz', 'store', 'soon1', 'soon2', 'soon3', 'lucky']);
  expect(ids[7]).toBe('conv1');
  expect(ids.indexOf('community')).toBeGreaterThan(6);
  expect(ids.indexOf('farm')).toBeGreaterThan(6);
  await expect(label(page, 'lucky')).toHaveAccessibleName(`Cửa hàng số may mắn. ${DESC}`);
  // 2. choose it (keyboard)
  await label(page, 'lucky').focus();
  const t0 = Date.now();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/so-may-man$/, { timeout: 3000 });
  console.log('list → S28', Date.now() - t0, 'ms');
  await waitLoaded(page);
  // 3. WebGL off: S26 shows 019's 3D error screen (V26-96) — no 2D version, no "Cửa hàng số may mắn" card or button
  const d2 = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await openMap(d2.page, 'none');
  await expect(d2.page.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeVisible({ timeout: 30_000 });
  await expect(d2.page.getByRole('button', { name: 'Về trang chủ' })).toBeVisible();
  await expect(d2.page.locator('.village-card')).toHaveCount(0);
  await expect(d2.page.getByRole('button', { name: /Cửa hàng số may mắn/ })).toHaveCount(0);
  await expect(d2.page.getByRole('link', { name: /Cửa hàng số may mắn/ })).toHaveCount(0);
  await expect(d2.page.getByText('Cửa hàng số may mắn')).toHaveCount(0);
  await evidence(d2.page, 'TC-009', 'no-webgl');
});
