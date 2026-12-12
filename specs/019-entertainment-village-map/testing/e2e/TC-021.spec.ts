import { expect, test } from '@playwright/test';
import { HD, bodyPoint, closeOpened, label, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-5.4] TC-021 a click on a building (6 px wobble) walks there and opens it', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // 1. the body of "Cửa hàng" (just under its floating name), the hand wobbling 6 px
  const [x, y] = await bodyPoint(page, 'store');
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 4, y + 3);
  await page.mouse.move(x + 6, y);
  await page.mouse.up();
  await expect.poll(async () => (await village(page)).pending, { timeout: 3000 }).toBe('store');
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 30_000 });
  // 2. back, then a click on the floating name "Chạy cùng chibi"
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await expect.poll(async () => (await village(page)).scene, { timeout: 30_000 }).toMatch(/3d|still/);
  await page.waitForTimeout(600);
  await label(page, 'runner').click();
  await expect.poll(async () => (await village(page)).player.walking, { timeout: 3000 }).toBe(true);
  await expect(page.locator('.village-loading[data-loading="loading"]')).toContainText('Đang tải Chạy cùng chibi…', { timeout: 30_000 });
  await expect(page).toHaveURL(/\/giai-tri\/chay-cung-chibi$/, { timeout: 30_000 });
});
