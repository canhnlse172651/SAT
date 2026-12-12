import { test, expect } from '@playwright/test';
import { evidence, freshEmail, GV_VIEW, outbox, RESET_REQUESTED } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-6.1] [001:AC-6.3] TC-023 Quên mật khẩu: cùng một thông báo, không gửi thư cho HV / e-mail lạ', async ({ page }) => {
  await page.goto('/dang-nhap');
  await page.getByRole('link', { name: 'Quên mật khẩu?' }).click();
  await expect(page).toHaveURL(/\/quen-mat-khau$/);
  await expect(page.getByRole('heading', { name: 'Quên mật khẩu', level: 1 })).toBeVisible();
  const before = (await outbox(page, 'hv1@sat.dev')).length;

  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('hv1@sat.dev');
  await page.getByRole('button', { name: 'Gửi liên kết đặt lại' }).click();
  await expect(page.getByText(RESET_REQUESTED)).toBeVisible();
  await evidence(page, 'TC-023', 1);

  // back to the form, an unknown e-mail
  const unknown = freshEmail('khongco');
  await page.getByRole('button', { name: 'Đổi email' }).click();
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(unknown);
  await page.getByRole('button', { name: 'Gửi liên kết đặt lại' }).click();
  await expect(page.getByText(RESET_REQUESTED)).toBeVisible();
  await evidence(page, 'TC-023', 2);

  await page.waitForTimeout(3_000); // the simulated provider takes ~1.5 s
  expect(await outbox(page, 'hv1@sat.dev')).toHaveLength(before);
  expect(await outbox(page, 'hv1@sat.dev', 'gv_password_reset')).toHaveLength(0);
  expect(await outbox(page, unknown)).toHaveLength(0);

  // invalid format
  await page.getByRole('button', { name: 'Đổi email' }).click();
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('abc');
  await page.getByRole('button', { name: 'Gửi liên kết đặt lại' }).click();
  await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toHaveAccessibleDescription(/Email không đúng định dạng\./);
  await evidence(page, 'TC-023', 3);
});
