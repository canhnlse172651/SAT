import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-9.5] TC-081 không tải được Cửa hàng → thông báo + "Thử lại"', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  const rx = /\/api\/store$/;
  await page.route(rx, (r) => r.abort());
  await page.goto(S24);
  await expect(page.getByText('Không tải được Cửa hàng. Vui lòng thử lại.')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('button', { name: 'Thử lại' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Mua/ })).toHaveCount(0);
  await expect(page.getByRole('list', { name: 'Kệ trưng bày' })).toHaveCount(0);
  await evidence(page, 'TC-081', 1);
  await page.unroute(rx);
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page.getByRole('list', { name: 'Kệ trưng bày' }).or(page.locator('[data-booth]')).first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible();
  await evidence(page, 'TC-081', 2);
});
