import { expect, test } from '@playwright/test';
import { STARTER_FIGURES } from '../../../../packages/shared/src/chibi';
import { api, closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-19.2] TC-176 bảng chi tiết: nhóm, giới tính, giá, Mua / Đã sở hữu / Cần thêm', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 500, owned: ['hat:cap'] });
  await api(page, 'PUT', '/api/me/figure', STARTER_FIGURES.male);
  await page.goto(S24);
  const shelf = page.getByRole('list', { name: 'Kệ trưng bày' });
  const facts = page.locator('.store-detail__facts');
  await shelf.getByRole('button', { name: /^Mũ phớt,/ }).click();
  await expect(page.getByRole('heading', { name: 'Mũ phớt' })).toBeVisible();
  await expect(facts).toContainText('NhómNón');
  await expect(facts).toContainText('Giới tínhNam');
  await expect(facts).toContainText('300 xu');
  await expect(page.getByRole('button', { name: 'Mua · 300 xu' })).toBeVisible();
  await evidence(page, 'TC-176', 1);
  await shelf.getByRole('button', { name: /^Mũ lưỡi trai,/ }).click();
  await expect(page.locator('.store-detail__owned')).toHaveText('Đã sở hữu');
  await expect(page.getByRole('button', { name: 'Mặc trong Nhân vật của tôi' })).toBeVisible();
  await page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Bộ trang phục' }).click();
  await shelf.getByRole('button', { name: /^Áo dài khăn đóng,/ }).click();
  await expect(facts).toContainText('Giới tínhNam');
  await expect(page.locator('.store-detail__premium')).toHaveText('Cao cấp');
  await expect(page.getByRole('button', { name: 'Cần thêm 4.500 xu' })).toBeDisabled();
  await evidence(page, 'TC-176', 3);
});
