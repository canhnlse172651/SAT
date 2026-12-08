import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, loseContext, newHv, restoreContext, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-21.8] TC-217 S24 mất ngữ cảnh rồi khôi phục trong 1 giây: gian hàng vẽ lại, giữ lựa chọn và mặc thử', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Phụ kiện' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Đôi cánh,/ }).click();
  await expect(page.getByRole('heading', { name: 'Đôi cánh' })).toBeVisible();
  await page.waitForTimeout(500);
  const attrs = async () => ({
    shelf: await booth.getAttribute('data-shelf'),
    highlight: await booth.getAttribute('data-highlight'),
    tryon: await booth.getAttribute('data-tryon'),
    detail: (await page.locator('.store-detail').first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim(),
  });
  const before = await attrs();
  const bal0 = (await api(page, 'GET', '/api/store')).balance;
  // 2. loseContext(), sau 1 giây restoreContext()
  await loseContext(page, '[data-booth]');
  await page.waitForTimeout(1000);
  await restoreContext(page);
  // 3. ảnh gian hàng sau 1 giây, đọc lại thuộc tính
  await page.waitForTimeout(1000);
  await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
  await expect(booth).toHaveAttribute('data-booth', 'ready');
  await evidence(page, 'TC-217', 1);
  const shot = await booth.locator('canvas').first().screenshot();
  expect(shot.length, 'gian hàng được vẽ lại (ảnh không trống)').toBeGreaterThan(5000);
  expect(await attrs()).toEqual(before);
  expect(before.tryon).toContain('Đôi cánh');
  await expect(page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Phụ kiện' })).toHaveAttribute('aria-checked', 'true');
  expect((await api(page, 'GET', '/api/store')).balance).toBe(bal0);
  // 4. chọn "Mua · {p} xu"
  const buy = page.getByRole('button', { name: /^Mua · [\d.]+ xu$/ });
  await buy.click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(page.getByText('Đã mua Đôi cánh.')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
  await evidence(page, 'TC-217', 2);
});
