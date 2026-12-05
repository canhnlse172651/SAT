import { expect, test, type Page } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, hvOf, newWorkspace, priceRow, rid, S24, T28, wallet } from './helpers';

test.afterAll(closeOpened);

async function savePrice(page: Page, price: string) {
  const row = page.locator('li.prices__row[aria-label="Vương miện"]');
  await row.getByRole('textbox', { name: 'Giá (xu) của Vương miện' }).fill(price);
  await row.getByRole('button', { name: 'Lưu giá Vương miện' }).click();
}

test('[017:AC-14.4] TC-127 GV lưu giá; HV tải lại S24 thấy và mua theo giá mới; biên 10 và 100.000', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await newWorkspace(browser);
  const b = await newWorkspace(browser);
  const hv1 = await hvOf(browser, a.page);
  const hv2 = await hvOf(browser, a.page);
  await wallet(hv1.page, { balance: 2000 });
  await api(hv1.page, 'POST', '/api/store/purchases', { itemId: 'hat:crown', price: 2000, requestId: rid() });
  await wallet(hv2.page, { balance: 3500 });
  await api(hv2.page, 'PUT', '/api/me/figure', { ...STARTER_FIGURES.female });
  await hv2.page.goto(S24);
  await a.page.goto(T28);
  await expect(a.page.getByRole('textbox', { name: 'Giá (xu) của Vương miện' })).toHaveValue('2000', { timeout: 20_000 });
  await savePrice(a.page, '3000');
  await expect(a.page.getByText('Đã lưu giá Vương miện: 3.000 xu.')).toBeVisible();
  await evidence(a.page, 'TC-127', 1);
  // hv2 tải lại S24
  await hv2.page.reload();
  await hv2.page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await hv2.page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  const item = hv2.page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Vương miện,/ });
  await expect(item).toHaveAttribute('aria-label', 'Vương miện, 3.000 xu, Nữ, Cao cấp');
  await item.click();
  await hv2.page.getByRole('button', { name: 'Mua · 3.000 xu' }).click();
  await hv2.page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(hv2.page.getByText('Đã mua Vương miện.')).toBeVisible();
  expect((await api(hv2.page, 'GET', '/api/store')).balance).toBe(500);
  await evidence(hv2.page, 'TC-127', 2);
  // hv1 giữ món đã mua; workspace B không đổi
  expect((await api(hv1.page, 'GET', '/api/store')).items.find((i: { id: string }) => i.id === 'hat:crown').owned).toBe(true);
  expect((await priceRow(b.page, 'hat:crown')).price).toBe(2000);
  // 3. biên 10 và 100000
  for (const [p, shown] of [['10', '10'], ['100000', '100.000']]) {
    await savePrice(a.page, p);
    await expect(a.page.getByText(`Đã lưu giá Vương miện: ${shown} xu.`)).toBeVisible();
    expect((await priceRow(a.page, 'hat:crown')).price).toBe(Number(p));
  }
});
