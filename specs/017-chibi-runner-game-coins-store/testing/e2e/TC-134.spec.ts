import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newWorkspace, T28 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-15.2] TC-134 "Khôi phục giá mặc định" tắt khi giá bằng mặc định', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newWorkspace(browser);
  await page.goto(T28);
  const restore = page.getByRole('button', { name: 'Khôi phục giá mặc định của Giày da' });
  const field = page.getByRole('textbox', { name: 'Giá (xu) của Giày da' });
  await expect(field).toHaveValue('200', { timeout: 20_000 });
  await expect(restore).toBeDisabled();
  await field.fill('500');
  await page.getByRole('button', { name: 'Lưu giá Giày da' }).click();
  await expect(page.getByText('Đã lưu giá Giày da: 500 xu.')).toBeVisible();
  await expect(restore).toBeEnabled();
  await evidence(page, 'TC-134', 1);
  await restore.click();
  await page.getByRole('button', { name: 'Khôi phục', exact: true }).click();
  await expect(field).toHaveValue('200');
  await expect(restore).toBeDisabled();
  await evidence(page, 'TC-134', 2);
});
