import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

// V26-99: thiết bị chậm → hạ chất lượng (data-quality > 0), không đứng yên, rồi nâng lại khi nhanh.
test('[017:AC-21.7] TC-188 thiết bị chậm: gian hàng hạ chất lượng, vẫn chuyển động, chức năng đủ, nâng lại khi nhanh', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  await page.clock.install();
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  await page.waitForTimeout(1500);
  expect.soft(await booth.getAttribute('data-quality'), 'bước 1: data-quality="0"').toBe('0');
  // 2. khung khoảng 40 ms trong 4 giây — đồng hồ trang dừng, nên chỉ có các khung do fastForward(40) tạo ra
  await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 100));
  for (let k = 0; k < 100; k++) {
    await page.clock.fastForward(40);
    if (k % 5 === 4) await page.waitForTimeout(30);
  }
  await page.waitForTimeout(300);
  await expect(booth).toHaveAttribute('data-animate', 'true');
  await expect(booth).toHaveAttribute('data-still', '');
  const q3 = Number(await booth.getAttribute('data-quality'));
  console.log('data-quality sau khi chậm', q3, 'fps', await booth.getAttribute('data-fps'));
  expect(q3).toBeGreaterThan(0);
  const canvas = booth.locator('canvas').first();
  const a = await canvas.screenshot();
  await page.clock.runFor(1000);
  await page.waitForTimeout(200);
  const b = await canvas.screenshot();
  expect(a.equals(b), 'hai ảnh cách 1 giây khác nhau (vẫn chuyển động)').toBe(false);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: /\S/ })).toHaveCount(0);
  await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
  await evidence(page, 'TC-188', 1);
  // 4. chọn một món, mặc thử, mua
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Giày dép' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Dép lê,/ }).click();
  await page.clock.runFor(300);
  expect(await booth.getAttribute('data-tryon')).toContain('Giày dép: Dép lê');
  await page.getByRole('button', { name: 'Mua · 100 xu' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await page.clock.runFor(500);
  await expect(page.getByText('Đã mua Dép lê.')).toBeVisible();
  expect((await api(page, 'GET', '/api/store')).balance).toBe(1150);
  await expect(page.locator('[data-scene3d="error"]')).toHaveCount(0);
  // 5. khung 16 ms trong 11 giây
  for (let k = 0; k < 11; k++) {
    await page.clock.runFor(1000);
    await page.waitForTimeout(50);
  }
  const q5 = Number(await booth.getAttribute('data-quality'));
  console.log('data-quality sau 11 giây nhanh', q5);
  expect(q5).toBeLessThan(q3);
  await evidence(page, 'TC-188', 2);
});
