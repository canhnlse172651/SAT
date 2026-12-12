import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, call, closeOpened, evidence, gv, newHv, priceRow, S24, setPrice, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-16.1] TC-140 giá của workspace ở ô, bảng chi tiết, hộp xác nhận; trừ đúng giá', async ({ browser }) => {
  test.setTimeout(90_000);
  const g = await gv(browser);
  try {
    await setPrice(g.page, 'hat:crown', 3000);
    const { page } = await newHv(browser);
    await wallet(page, { balance: 3500 });
    await api(page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female });
    await page.goto(S24);
    await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
    await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
    const item = page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Vương miện,/ });
    await expect(item).toHaveAttribute('aria-label', 'Vương miện, 3.000 xu, Nữ, Cao cấp');
    await item.click();
    await expect(page.locator('.store-detail__facts')).toContainText('3.000 xu');
    await page.getByRole('button', { name: 'Mua · 3.000 xu' }).click();
    const dlg = page.getByRole('alertdialog');
    await expect(dlg.getByText('Giá: 3.000 xu · Số xu còn lại sau khi mua: 500 xu.')).toBeVisible();
    await evidence(page, 'TC-140', 1);
    await dlg.getByRole('button', { name: 'Mua', exact: true }).click();
    await expect(page.getByText('Đã mua Vương miện.')).toBeVisible();
    expect((await api(page, 'GET', '/api/store')).balance).toBe(500);
    const tx = (await api(page, 'GET', '/api/game/transactions')).items;
    expect(tx[0].amount).toBe(-3000);
    await evidence(page, 'TC-140', 2);
  } finally {
    const row = await priceRow(g.page, 'hat:crown');
    if (row.custom) await call(g.page, 'POST', '/api/store/prices/hat:crown/restore', { expectedVersion: row.version });
  }
});
