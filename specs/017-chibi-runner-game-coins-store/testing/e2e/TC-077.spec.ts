import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-18.1] TC-077 nút giỏ hàng ở S09 mở Cửa hàng 3D toàn cửa sổ', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1250 });
  await page.goto('/hv/xep-hang');
  await page.getByRole('link', { name: 'Cửa hàng' }).click();
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang$/);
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
