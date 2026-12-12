import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newWorkspace, T28 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-15.4] TC-137 rời T28 khi có giá chưa lưu: "Ở lại" / "Rời trang"', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newWorkspace(browser);
  await page.goto(T28);
  const field = page.getByRole('textbox', { name: 'Giá (xu) của Vương miện' });
  await expect(field).toHaveValue('2000', { timeout: 20_000 });
  await field.fill('2500');
  await expect(page.getByText('Chưa lưu', { exact: true })).toBeVisible();
  // 1 – 2. Dashboard → "Ở lại"
  await page.getByRole('link', { name: 'Dashboard' }).first().click();
  const dlg = page.getByRole('alertdialog').or(page.getByRole('dialog', { name: 'Rời trang?' }));
  await expect(dlg.getByText('Có giá chưa lưu. Rời trang mà không lưu?')).toBeVisible();
  await expect(dlg.getByRole('button', { name: 'Ở lại' })).toBeFocused();
  await expect(dlg.getByRole('button', { name: 'Rời trang' })).toBeVisible();
  await evidence(page, 'TC-137', 1);
  await dlg.getByRole('button', { name: 'Ở lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${T28}$`));
  await expect(field).toHaveValue('2500');
  // 3. lặp lại, "Rời trang"
  await page.getByRole('link', { name: 'Dashboard' }).first().click();
  await dlg.getByRole('button', { name: 'Rời trang' }).click();
  await expect(page).toHaveURL(/\/gv$/);
  await evidence(page, 'TC-137', 2);
  await page.goto(T28);
  await expect(page.getByRole('textbox', { name: 'Giá (xu) của Vương miện' })).toHaveValue('2000', { timeout: 20_000 });
});
