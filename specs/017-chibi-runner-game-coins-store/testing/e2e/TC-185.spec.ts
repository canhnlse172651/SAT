import { expect, test } from '@playwright/test';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-21.3] TC-185 không có WebGL: bản 2D đủ chức năng', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { noWebGL: true });
  await wallet(page, { balance: 1250, owned: ['hat:beanie'] });
  await page.goto(S24);
  await expect(page.getByText('Thiết bị của bạn không hiển thị được gian hàng 3D. Bạn vẫn có thể xem và mua trang bị.')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-booth]')).toHaveAttribute('data-booth', '2d');
  await expect(page.getByRole('heading', { name: 'Cửa hàng' })).toBeVisible();
  await expect(page.getByText('1.250 xu', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Quay lại' }).or(page.getByRole('link', { name: 'Quay lại' })).first()).toBeVisible();
  expect(await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio').allInnerTexts()).toEqual(['Nam', 'Nữ', 'Chung']);
  expect(await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio').allInnerTexts()).toEqual(['Nón', 'Áo', 'Quần / Váy', 'Bộ trang phục', 'Phụ kiện', 'Giày dép']);
  await page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' }).click();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' }).click();
  const tiles = page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button');
  const labels = await tiles.evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? ''));
  console.log(labels.join(' | '));
  expect(labels.map((l) => l.split(', ')[0])).toEqual(['Mũ lưỡi trai', 'Mũ len', 'Nơ cài tóc', 'Mũ phù thủy', 'Vương miện', 'Nón lá']);
  expect(labels).toContain('Mũ len, Đã sở hữu, Chung');
  expect(labels).toContain('Vương miện, 2.000 xu, Nữ, Cao cấp');
  expect(await tiles.first().locator('svg, img').count()).toBeGreaterThan(0);
  await evidence(page, 'TC-185', 1);
  await tiles.filter({ has: page.locator('[data-spot="hat:witch"]') }).or(page.getByRole('button', { name: /^Mũ phù thủy,/ })).first().click();
  await expect(page.getByRole('heading', { name: 'Mũ phù thủy' })).toBeVisible();
  await expect(page.locator('.store-detail__art svg, .store-detail__art img').first()).toBeVisible();
  await page.getByRole('button', { name: 'Mua · 300 xu' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Mua', exact: true }).click();
  await expect(page.getByText('Đã mua Mũ phù thủy.')).toBeVisible();
  expect((await api(page, 'GET', '/api/store')).balance).toBe(950);
  await evidence(page, 'TC-185', 2);
});
