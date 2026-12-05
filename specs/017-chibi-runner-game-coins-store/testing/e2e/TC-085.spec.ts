import { expect, test } from '@playwright/test';
import { closeOpened, evidence, MAP, newHv, quietMap, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-10.2] TC-085 mua thành công: "Đã mua …", "Mặc ngay", số dư, "Đã sở hữu", lịch sử', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 2322 });
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  await shelf.getByRole('button', { name: /^Vương miện,/ }).click();
  await page.getByRole('button', { name: 'Mua · 2.000 xu' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(page.getByText('Đã mua Vương miện.')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Mặc ngay' })).toBeVisible();
  await expect(page.getByText('322 xu', { exact: true }).first()).toBeVisible();
  const btn = shelf.getByRole('button', { name: /^Vương miện,/ });
  await expect(btn).toHaveAttribute('aria-label', 'Vương miện, Đã sở hữu, Nữ, Cao cấp');
  await expect(btn.locator('.shelf-item__tag')).toContainText('Đã sở hữu');
  await evidence(page, 'TC-085', 1);
  await quietMap(page);
  await page.goto(MAP);
  await page.getByRole('button', { name: 'Lịch sử xu' }).first().click();
  const row = page.getByRole('dialog', { name: 'Lịch sử xu' }).locator('li').first();
  await expect(row.locator('.coin-history__label')).toHaveText('Mua Vương miện');
  await expect(row.locator('.coin-history__amount')).toHaveText('−2.000 xu');
  await expect(row.locator('.coin-history__balance')).toHaveText('Số dư 322 xu');
  await evidence(page, 'TC-085', 2);
});
