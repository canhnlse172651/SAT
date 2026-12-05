import { expect, test } from '@playwright/test';
import { PHONE, S28, closeOpened, evidence, newPage, waitLoaded } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-1.3] TC-003 a guest opening S28 goes to A01 and back to S28 after signing in', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newPage(browser, { viewport: PHONE });
  await page.goto(S28);
  await expect(page).toHaveURL(/\/dang-nhap\?returnTo=/);
  expect(decodeURIComponent(page.url())).toContain('/giai-tri/so-may-man');
  await page.getByLabel('Email').fill('hv1@sat.dev');
  await page.getByLabel('Mật khẩu').fill('HocVien2026');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(/\/giai-tri\/so-may-man$/, { timeout: 15_000 });
  await waitLoaded(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Cửa hàng số may mắn' })).toBeVisible();
  await evidence(page, 'TC-003');
});
