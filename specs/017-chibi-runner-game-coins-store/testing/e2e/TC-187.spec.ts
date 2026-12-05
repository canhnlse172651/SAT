import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-21.4] TC-187 giảm chuyển động: gian hàng đứng yên, chức năng đủ', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { reducedMotion: true });
  await wallet(page, { balance: 1250 });
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  await expect(booth).toHaveAttribute('data-animate', 'false');
  await expect(booth).toHaveAttribute('data-still', 'reduced');
  await page.waitForTimeout(1000);
  const a = await booth.screenshot();
  await page.waitForTimeout(2000);
  const b = await booth.screenshot();
  expect(a.equals(b), 'hai ảnh cách 2 giây giống nhau').toBe(true);
  await evidence(page, 'TC-187', 1);
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  await shelf.getByRole('button', { name: /^Bốt,/ }).click();
  expect(await booth.getAttribute('data-tryon')).toContain('Giày dép: Bốt');
  await shelf.getByRole('button', { name: /^Dép lê,/ }).click();
  expect(await booth.getAttribute('data-tryon')).toContain('Giày dép: Dép lê');
  const c = await booth.screenshot();
  await page.waitForTimeout(1000);
  expect(c.equals(await booth.screenshot()), 'không hoạt ảnh sau khi mặc thử').toBe(true);
  await page.getByRole('button', { name: 'Mua · 100 xu' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(page.getByText('Đã mua Dép lê.')).toBeVisible();
  expect((await api(page, 'GET', '/api/store')).balance).toBe(1150);
  await evidence(page, 'TC-187', 2);
});
