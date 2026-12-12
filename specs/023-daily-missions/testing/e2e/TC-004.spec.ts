import { expect, test } from '@playwright/test';
import { call, closeOpened, evidence, newPage } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-1.4] TC-004 signed out: GET 401, /giai-tri → A01 ?returnTo=/giai-tri, sign-in hv1 opens S26 again', async ({ browser }) => {
  const { page } = await newPage(browser, { viewport: { width: 390, height: 844 } });
  const r = await call(page, 'GET', '/api/missions/today');
  expect(r.status).toBe(401);
  await page.goto('/giai-tri');
  await expect(page).toHaveURL(/\/dang-nhap\?returnTo=(%2F|\/)giai-tri/);
  await evidence(page, 'TC-004', 1);
  await call(page, 'DELETE', '/api/dev/throttles');
  await page.getByLabel('Email').fill('hv1@sat.dev');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('HocVien2026');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(/\/giai-tri$/, { timeout: 20_000 });
  await expect(page.locator('[data-village]').first()).toBeAttached({ timeout: 30_000 });
  await evidence(page, 'TC-004', 2);
});
