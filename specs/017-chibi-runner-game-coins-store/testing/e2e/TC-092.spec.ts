import { expect, test, type Page } from '@playwright/test';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

async function openLeather(page: Page) {
  await page.goto(S24);
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Giày da,/ }).click();
  await expect(page.getByRole('button', { name: 'Mua · 200 xu' })).toBeVisible();
}

test('[017:AC-10.6] TC-092 hai tab cùng mua một món: tab 2 "Bạn đã sở hữu món này.", trừ một lần', async ({ browser }) => {
  test.setTimeout(120_000);
  const { ctx, page } = await newHv(browser);
  await wallet(page, { balance: 1000 });
  const tab2 = await ctx.newPage();
  await openLeather(page);
  await openLeather(tab2);
  await page.getByRole('button', { name: 'Mua · 200 xu' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(page.getByText('Đã mua Giày da.')).toBeVisible({ timeout: 15_000 });
  await tab2.getByRole('button', { name: 'Mua · 200 xu' }).click();
  await tab2.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(tab2.getByText('Bạn đã sở hữu món này.')).toBeVisible({ timeout: 15_000 });
  await evidence(tab2, 'TC-092');
  expect((await api(page, 'GET', '/api/store')).balance).toBe(800);
});
