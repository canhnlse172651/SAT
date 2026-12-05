import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newWorkspace, T28 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-14.3] TC-126 "Chưa lưu" và nút "Lưu" theo giá đã nhập', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newWorkspace(browser);
  await page.goto(T28);
  const row = page.locator('li.prices__row[aria-label="Vương miện"]');
  const field = row.getByRole('textbox', { name: 'Giá (xu) của Vương miện' });
  const save = row.getByRole('button', { name: 'Lưu giá Vương miện' });
  await expect(field).toHaveValue('2000', { timeout: 20_000 });
  await field.fill('2500');
  await expect(row.getByText('Chưa lưu', { exact: true })).toBeVisible();
  await expect(save).toBeEnabled();
  await evidence(page, 'TC-126', 1);
  await field.fill('2000');
  await expect(row.getByText('Chưa lưu', { exact: true })).toHaveCount(0);
  await expect(save).toBeDisabled();
  await field.fill('2500');
  await save.click();
  await expect(page.getByText('Đã lưu giá Vương miện: 2.500 xu.')).toBeVisible();
  await expect(save).toBeDisabled();
  await expect(row.getByText('Chưa lưu', { exact: true })).toHaveCount(0);
  await expect(field).toHaveValue('2500');
  await evidence(page, 'TC-126', 2);
});
