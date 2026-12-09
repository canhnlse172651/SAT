import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, storeFromMap, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-18.1] TC-077 công trình "Cửa hàng" trên S26 mở Cửa hàng 3D toàn cửa sổ (V26-105)', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  // V26-105: không còn nút giỏ hàng — S24 mở bằng công trình "Cửa hàng" trên bản đồ S26
  await storeFromMap(page);
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible();
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible();
  const g = page.getByRole('radiogroup', { name: 'Giới tính' });
  expect(await g.getByRole('radio').allInnerTexts()).toEqual(['Nam', 'Nữ', 'Chung']);
  const n = page.getByRole('radiogroup', { name: 'Nhóm' });
  expect(await n.getByRole('radio').allInnerTexts()).toEqual(['Nón', 'Áo', 'Quần / Váy', 'Bộ trang phục', 'Phụ kiện', 'Giày dép']);
  await expect(n.getByRole('radio', { name: 'Nón' })).toHaveAttribute('aria-checked', 'true');
  const booth = page.locator('[data-booth]');
  await expect(booth).toHaveAttribute('data-booth', 'ready', { timeout: 30_000 });
  expect(await booth.getAttribute('data-shelf')).not.toBe('');
  await expect(booth.getByRole('img')).toHaveAttribute('aria-label', /^Nhân vật: /);
  await expect(booth).toHaveAttribute('data-animate', 'true');
  await evidence(page, 'TC-077');
});
