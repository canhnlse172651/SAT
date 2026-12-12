import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-10.9] TC-096 mất kết nối / 503 khi mua: "Chưa mua được. Vui lòng thử lại.", mua lại một lần', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1000 });
  let n = 0;
  const rx = /\/api\/store\/purchases$/;
  await page.route(rx, (r) => {
    n++;
    if (n === 1) return r.abort();
    return r.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: { code: 'INTERNAL', message: 'x', requestId: 'qa' } }) });
  });
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Giày da,/ }).click();
  // hộp xác nhận vẫn mở sau mỗi lần thất bại: xác nhận lại trong cùng hộp
  await page.getByRole('button', { name: 'Mua · 200 xu' }).click();
  for (let k = 0; k < 2; k++) {
    await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
    await expect(page.getByText('Chưa mua được. Vui lòng thử lại.')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('1.000 xu', { exact: true }).first()).toBeVisible();
  }
  await evidence(page, 'TC-096', 1);
  expect((await api(page, 'GET', '/api/store')).items.find((i: { id: string }) => i.id === 'shoes:leather').owned).toBe(false);
  await page.unroute(rx);
  await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(page.getByText('Đã mua Giày da.')).toBeVisible({ timeout: 15_000 });
  const s = await api(page, 'GET', '/api/store');
  expect(s.balance).toBe(800);
  expect(((await api(page, 'GET', '/api/game/transactions')).items as unknown[]).length).toBe(1);
  await evidence(page, 'TC-096', 2);
});
