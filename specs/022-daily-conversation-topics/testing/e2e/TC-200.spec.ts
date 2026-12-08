import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-21.1] TC-200 Khách sạn without WebGL: no 2D version, the "Không tải được hình 3D" screen (V26-96)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP, noWebGL: true });
  await page.goto('/giai-tri/giao-tiep/khach-san');
  await expect(page.locator('[data-scene3d="error"]')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Không tải được hình 3D' })).toBeVisible();
  expect(await page.locator('[data-view="2d"]').count(), 'no 2D hall').toBe(0);
  expect(await page.locator('.story-name, .story-2d__who').count(), 'no 2D characters').toBe(0);
  expect(await page.getByText('Thiết bị của bạn không hiển thị được khách sạn 3D. Bạn vẫn học được đầy đủ.').count()).toBe(0);
  expect(await page.getByRole('button', { name: 'Nói chuyện với Lễ tân' }).count()).toBe(0);
  await evidence(page, 'TC-200', 1);
});
