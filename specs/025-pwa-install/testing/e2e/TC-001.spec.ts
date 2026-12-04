import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, newCtx } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-1.1] TC-001 manifest: <link rel="manifest">, name "SAT – Học tiếng Trung", short_name "SAT", standalone', async ({ browser }) => {
  const { page } = await newCtx(browser, { viewport: DESKTOP });
  // 1. Mở /
  await page.goto('/');
  await expect(page).toHaveURL(/\/dang-nhap/);
  // 2. Đọc <link rel="manifest"> và tải /manifest.webmanifest
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBe('/manifest.webmanifest');
  const res = await page.request.get(href!);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toMatch(/application\/manifest\+json/);
  const m = await res.json();
  expect(m.name).toBe('SAT – Học tiếng Trung');
  expect(m.short_name).toBe('SAT');
  expect(m.display).toBe('standalone');
  await evidence(page, 'TC-001', 1);
});
