import { expect, test } from '@playwright/test';
import { DESKTOP, badge, closeOpened, evidence, missionsButton, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-4.5] TC-026 missions cannot be loaded: no badge, "Không tải được nhiệm vụ. Vui lòng thử lại." + "Thử lại", no 0; the map works; "Thử lại" shows 3', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await page.route('**/api/missions/today', (r) => r.abort());
  // 1. S26
  await openMap(page);
  await page.waitForTimeout(1500);
  await expect(badge(page)).toHaveCount(0);
  // 2. "Nhiệm vụ"
  await missionsButton(page).click();
  const panel = page.getByRole('dialog', { name: 'Nhiệm vụ hằng ngày' });
  await expect(panel.getByText('Không tải được nhiệm vụ. Vui lòng thử lại.')).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  expect(await panel.innerText()).not.toMatch(/\b0\/\d|\+0 xu/);
  await evidence(page, 'TC-026', 1);
  // the map still works: zoom in changes the zoom
  await missionsButton(page).click();
  const z0 = (await village(page)).zoom;
  await page.getByRole('button', { name: 'Phóng to' }).click();
  await expect.poll(async () => (await village(page)).zoom).toBeGreaterThan(z0);
  // 3. the panel open again (still blocked: the error again — it reloads on every opening, AC-6.3), unblock, "Thử lại"
  await missionsButton(page).click();
  await expect(panel.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await page.unroute('**/api/missions/today');
  await panel.getByRole('button', { name: 'Thử lại' }).click();
  await expect(panel.locator('.mission-row:not(.mission-row--bonus)')).toHaveCount(3);
  await evidence(page, 'TC-026', 2);
});
