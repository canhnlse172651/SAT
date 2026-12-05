import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-21.3] TC-186 mất ngữ cảnh đồ họa: chuyển 2D, giữ lựa chọn, số dư, bảng chi tiết', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  await page.goto(S24);
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Phụ kiện' }).click();
  await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button', { name: /^Đôi cánh,/ }).click();
  const lost = await page.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>('.booth__canvas canvas, [data-booth] canvas');
    const gl = (c?.getContext('webgl2') ?? c?.getContext('webgl')) as WebGLRenderingContext | null;
    const ext = gl?.getExtension('WEBGL_lose_context');
    ext?.loseContext();
    return !!ext;
  });
  expect(lost).toBe(true);
  await expect(page.getByText('Thiết bị của bạn không hiển thị được gian hàng 3D. Bạn vẫn có thể xem và mua trang bị.')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', '2d');
  await expect(page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Phụ kiện' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Đôi cánh' })).toBeVisible();
  await evidence(page, 'TC-186');
});
