import { expect, test, type Page } from '@playwright/test';
import { closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

async function crown(page: Page) {
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Vương miện,/ }).click();
}

test('[017:AC-10.3] TC-087 "Mặc ngay" / "Mặc trong Nhân vật của tôi" mở hộp "Nhân vật của tôi"', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 2322 });
  await page.goto(S24);
  await crown(page);
  await page.getByRole('button', { name: 'Mua · 2.000 xu' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await page.getByRole('button', { name: 'Mặc ngay' }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so\?hop=nhan-vat/);
  const dlg = page.getByRole('dialog', { name: 'Nhân vật của tôi' });
  await expect(dlg).toBeVisible({ timeout: 20_000 });
  await expect(dlg.getByText('Trang bị của tôi')).toBeVisible();
  await expect(dlg.getByRole('button', { name: /Vương miện/ }).or(dlg.getByText('Vương miện')).first()).toBeVisible();
  await evidence(page, 'TC-087', 1);
  await page.goto(S24);
  await crown(page);
  await page.getByRole('button', { name: 'Mặc trong Nhân vật của tôi' }).click();
  await expect(page).toHaveURL(/\/hv\/ho-so\?hop=nhan-vat/);
  await expect(page.getByRole('dialog', { name: 'Nhân vật của tôi' })).toBeVisible({ timeout: 20_000 });
  await evidence(page, 'TC-087', 2);
});
