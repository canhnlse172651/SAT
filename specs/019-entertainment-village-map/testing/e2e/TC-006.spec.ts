import { expect, test } from '@playwright/test';
import { ORIGIN, PHONE, closeOpened, newPage } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-2.2] TC-006 a guest is sent to A01 and back to the same S27 after sign-in', async ({ browser }) => {
  const { page } = await newPage(browser, { viewport: PHONE });
  await page.goto('/giai-tri/chay-cung-chibi');
  await expect(page).toHaveURL(/\/dang-nhap\?returnTo=/);
  expect(decodeURIComponent(page.url())).toContain('returnTo=/giai-tri/chay-cung-chibi');
  await page.getByLabel('Email').fill('hv1@sat.dev');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('HocVien2026');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(`${ORIGIN}/giai-tri/chay-cung-chibi`);
  await expect(page.getByRole('heading', { name: 'Chạy cùng chibi' })).toBeVisible();
});
