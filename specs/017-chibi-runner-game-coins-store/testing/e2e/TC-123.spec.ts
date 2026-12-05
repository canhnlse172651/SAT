import { expect, test } from '@playwright/test';
import { STORE_ITEMS } from '../../../../packages/shared/src/store';
import { api, closeOpened, evidence, gv, T28 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-14.1] TC-123 T28 "Giá Cửa hàng": khung GV, dòng giới thiệu, 34 món theo nhóm, cột giới tính, Cao cấp, Lưu, Khôi phục', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await gv(browser);
  const custom = ((await api(page, 'GET', '/api/store/prices')).items as { custom: boolean }[]).filter((r) => r.custom);
  expect(custom.length, 'không có giá tùy chỉnh').toBe(0);
  await page.goto(T28);
  await expect(page.getByRole('heading', { level: 1, name: 'Giá Cửa hàng' })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Giá áp dụng cho các lần mua sau khi lưu. Học viên đã mua giữ nguyên món đã mua.')).toBeVisible();
  // thanh bên GV: "Kho tự học" đang chọn
  const side = page.getByRole('link', { name: 'Kho tự học' }).first();
  await expect(side).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('navigation', { name: 'Kho tự học' }).getByRole('link', { name: 'Giá Cửa hàng' })).toBeVisible();
  const groups = await page.locator('.prices__group-title').allInnerTexts();
  expect(groups).toEqual(['Nón', 'Áo', 'Quần / Váy', 'Bộ trang phục', 'Phụ kiện', 'Giày dép']);
  const rows = page.locator('li.prices__row');
  await expect(rows).toHaveCount(34);
  const names = await rows.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  const { itemName } = await import('../../../../packages/shared/src/store');
  expect(names).toEqual(STORE_ITEMS.map((i) => itemName(i.id)));
  const genders = await rows.locator('text=/^Giới tính: /').allInnerTexts();
  expect(genders.filter((g) => g === 'Giới tính: Nam').length).toBe(6);
  expect(genders.filter((g) => g === 'Giới tính: Nữ').length).toBe(6);
  expect(genders.filter((g) => g === 'Giới tính: Chung').length).toBe(22);
  await expect(rows.locator('.store-detail__premium', { hasText: 'Cao cấp' })).toHaveCount(8);
  for (let k = 0; k < 34; k++) {
    const r = rows.nth(k);
    const it = STORE_ITEMS[k]!;
    const nm = itemName(it.id);
    await expect(r.locator('svg, img, canvas, [class*="art"]').first()).toBeAttached();
    await expect(r.getByText(`Mặc định: ${it.defaultPrice.toLocaleString('de-DE')} xu`)).toBeVisible();
    await expect(r.getByRole('textbox', { name: `Giá (xu) của ${nm}` })).toHaveValue(String(it.defaultPrice));
    await expect(r.getByRole('button', { name: `Lưu giá ${nm}` })).toBeVisible();
    await expect(r.getByRole('button', { name: `Khôi phục giá mặc định của ${nm}` })).toBeVisible();
  }
  await evidence(page, 'TC-123');
});
