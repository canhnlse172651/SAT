import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-10.1] TC-084 hộp xác nhận mua', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { balance: 2322 });
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Vương miện,/ }).click();
  await page.getByRole('button', { name: 'Mua · 2.000 xu' }).click();
  const dlg = page.getByRole('alertdialog').filter({ hasText: 'Mua Vương miện?' });
  await expect(dlg).toBeVisible();
  await expect(dlg.getByText('Giá: 2.000 xu · Số xu còn lại sau khi mua: 322 xu.')).toBeVisible();
  expect(await dlg.getByRole('button').allInnerTexts()).toEqual(expect.arrayContaining(['Hủy', 'Mua']));
  expect(await dlg.getByRole('button').count()).toBe(2);
  await evidence(page, 'TC-084');
});
