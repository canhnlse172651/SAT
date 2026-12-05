import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-21.5] TC-188 thiết bị chậm: gian hàng đứng yên (slow), không 2D, chức năng đủ', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  await page.clock.install();
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  for (let k = 0; k < 24; k++) {
    await page.clock.fastForward(250);
    if (k % 4 === 3) await page.waitForTimeout(50);
  }
  await page.waitForTimeout(300);
  await expect(booth).toHaveAttribute('data-animate', 'false');
  await expect(booth).toHaveAttribute('data-still', 'slow');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await evidence(page, 'TC-188', 1);
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Dép lê,/ }).click();
  expect(await booth.getAttribute('data-tryon')).toContain('Giày dép: Dép lê');
  await page.getByRole('button', { name: 'Mua · 100 xu' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(page.getByText('Đã mua Dép lê.')).toBeVisible();
  expect((await api(page, 'GET', '/api/store')).balance).toBe(1150);
  await expect(booth).toHaveAttribute('data-booth', 'ready');
  await evidence(page, 'TC-188', 2);
});
