import { expect, test } from '@playwright/test';
import { api, call, closeOpened, evidence, gv, newHv, newPage, priceRow, S24, setPrice, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-16.1] TC-189 giá Mũ len 180 xu ở kệ, bảng chi tiết, hộp xác nhận, bản 2D; trừ đúng 180', async ({ browser }) => {
  test.setTimeout(120_000);
  const g = await gv(browser);
  try {
    await setPrice(g.page, 'hat:beanie', 180);
    const { ctx, page } = await newHv(browser);
    await wallet(page, { balance: 1250 });
    await page.goto(S24);
    await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
    const item = page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Mũ len,/ });
    await expect(item).toHaveAttribute('aria-label', /^Mũ len, 180 xu,/);
    await expect(item.locator('.shelf-item__price')).toHaveText('180 xu');
    await item.click();
    await expect(page.locator('.store-detail__facts')).toContainText('180 xu');
    await page.getByRole('button', { name: 'Mua · 180 xu' }).click();
    await expect(page.getByRole('alertdialog').getByText('Giá: 180 xu · Số xu còn lại sau khi mua: 1.070 xu.')).toBeVisible();
    await evidence(page, 'TC-189', 1);
    // bản 2D cũng 180 xu (trước khi mua, cùng HV)
    const d2 = await newPage(browser, { noWebGL: true });
    await d2.ctx.addCookies(await ctx.cookies());
    await d2.page.goto(S24);
    await expect(d2.page.locator('[data-booth]')).toHaveAttribute('data-booth', '2d', { timeout: 20_000 });
    await d2.page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
    await expect(d2.page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Mũ len,/ })).toContainText('180 xu');
    await evidence(d2.page, 'TC-189', 2);
    await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
    await expect(page.getByText('Đã mua Mũ len.')).toBeVisible();
    await expect(page.getByText('1.070 xu', { exact: true }).first()).toBeVisible();
    expect((await api(page, 'GET', '/api/store')).balance).toBe(1070);
  } finally {
    const row = await priceRow(g.page, 'hat:beanie');
    if (row.custom) await call(g.page, 'POST', '/api/store/prices/hat:beanie/restore', { expectedVersion: row.version });
  }
});
