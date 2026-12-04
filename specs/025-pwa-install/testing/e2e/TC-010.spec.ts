import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvPage } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-2.2] TC-010 HV on "iPhone 13": "Cài ứng dụng" left of the cart on S01 (no browser offer)', async ({ browser }) => {
  const { page } = await hvPage(browser, { device: 'iphone' });
  // 1. Mở S01
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  const head = page.getByRole('banner');
  const btn = head.getByRole('button', { name: 'Cài ứng dụng' });
  await expect(btn).toBeVisible();
  const b = (await btn.boundingBox())!;
  const c = (await head.getByRole('link', { name: 'Cửa hàng' }).boundingBox())!;
  expect(b.x + b.width).toBeLessThanOrEqual(c.x + 0.5);
  expect(Math.abs(b.y - c.y)).toBeLessThan(4);
  await evidence(page, 'TC-010', 1);
});
