import { expect, test } from '@playwright/test';
import { PHONE, TEMPLE, closeOpened, evidence, newPage } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-1.3] TC-003 a guest opening S32 goes to A01 and back to S32 after signing in', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newPage(browser, { viewport: PHONE });
  // 1. Mở /giai-tri/chua (not signed in)
  await page.goto(TEMPLE);
  await expect(page).toHaveURL(/\/dang-nhap/);
  await expect(page.getByRole('button', { name: 'Đăng nhập' })).toBeVisible();
  await expect(page.locator('[data-screen="S32"]')).toHaveCount(0);
  await evidence(page, 'TC-003', 1);
  // 2. Đăng nhập bằng hv1@sat.dev
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('hv1@sat.dev');
  await page.getByRole('textbox', { name: 'Mật khẩu', exact: true }).fill('HocVien2026');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/dang-nhap'), { timeout: 20_000 });
  await page.waitForTimeout(1500);
  await evidence(page, 'TC-003', 'after-login');
  await expect(page).toHaveURL(new RegExp(`${TEMPLE}$`), { timeout: 20_000 });
  await expect(page.locator('[data-screen="S32"]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Chùa · 寺庙 sìmiào' })).toBeVisible();
  await evidence(page, 'TC-003', 2);
});
