import { expect, test, type Page } from '@playwright/test';
import { api, closeOpened, evidence, newHv, newPage, S24, wallet } from './helpers';

test.afterAll(closeOpened);

async function openItem(page: Page, name: string) {
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: new RegExp(`^${name},`) }).click();
}

test('[017:AC-10.5] TC-089 hai thiết bị: số dư không đủ lúc xác nhận → "Bạn không đủ xu để mua món này."', async ({ browser }) => {
  test.setTimeout(120_000);
  const d1 = await newHv(browser);
  await wallet(d1.page, { balance: 300 });
  const d2 = await newPage(browser);
  await api(d2.page, 'POST', '/api/dev/session', { role: 'HV', userId: d1.id }, 201);
  await openItem(d1.page, 'Giày da');
  await d1.page.getByRole('button', { name: 'Mua · 200 xu' }).click();
  await expect(d1.page.getByRole('alertdialog')).toBeVisible();
  await openItem(d2.page, 'Bốt');
  await d2.page.getByRole('button', { name: 'Mua · 250 xu' }).click();
  await d2.page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(d2.page.getByText('Đã mua Bốt.')).toBeVisible({ timeout: 15_000 });
  await d1.page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(d1.page.getByText('Bạn không đủ xu để mua món này.')).toBeVisible({ timeout: 15_000 });
  await expect(d1.page.getByText('50 xu', { exact: true }).first()).toBeVisible();
  await evidence(d1.page, 'TC-089');
  const s = await api(d1.page, 'GET', '/api/store');
  expect(s.balance).toBe(50);
  expect(s.items.find((i: { id: string }) => i.id === 'shoes:leather').owned).toBe(false);
});
