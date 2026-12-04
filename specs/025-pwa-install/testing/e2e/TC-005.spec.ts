import { expect, test } from '@playwright/test';
import { DESKTOP, GV_LOGIN, HV_LOGIN, closeOpened, evidence, loginOnA01, logout, newCtx } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-1.4] TC-005 installed app opens start_url "/" on the role home: A01 signed out, T01 for GV, S01 for HV', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newCtx(browser, { viewport: DESKTOP, installed: true });
  // 1. Chưa đăng nhập, mở start_url /
  await page.goto('/');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.getByRole('button', { name: 'Đăng nhập' })).toBeVisible();
  await evidence(page, 'TC-005', 1);
  // 2. Đăng nhập GV ở A01 → T01
  await loginOnA01(page, ...GV_LOGIN);
  await expect(page).toHaveURL(/\/gv$/);
  await expect(page).toHaveTitle(/Dashboard/);
  await evidence(page, 'TC-005', 2);
  // 3. Đăng xuất, đăng nhập HV → S01
  await page.getByRole('link', { name: 'Tài khoản' }).click();
  await logout(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await loginOnA01(page, ...HV_LOGIN(1));
  await expect(page).toHaveURL(/\/hv$/);
  await expect(page).toHaveTitle(/Lớp của tôi/);
  // 4. Mở lại / với phiên HV → S01
  await page.goto('/');
  await expect(page).toHaveURL(/\/hv$/);
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await evidence(page, 'TC-005', 4);
});
