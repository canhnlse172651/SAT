import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, S24, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-18.6] TC-175 tổ hợp không có món: "Chưa có món nào trong mục này."', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 100 });
  await page.goto(S24);
  const pick = (r: string, v: string) => page.getByRole('radiogroup', { name: r }).getByRole('radio', { name: v }).click();
  await pick('Giới tính', 'Chung');
  await pick('Nhóm', 'Bộ trang phục');
  await expect(page.getByText('Chưa có món nào trong mục này.').first()).toBeVisible();
  await expect(page.getByRole('radiogroup', { name: 'Giới tính' }).getByRole('radio', { name: 'Nữ' })).toBeEnabled();
  await expect(page.getByRole('radiogroup', { name: 'Nhóm' }).getByRole('radio', { name: 'Nón' })).toBeEnabled();
  await evidence(page, 'TC-175', 1);
  await pick('Giới tính', 'Nữ');
  const names = (await page.getByRole('list', { name: 'Kệ trưng bày' }).getByRole('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') ?? ''))).map((l) => l.split(', ')[0]);
  expect(names).toEqual(['Đầm búp bê xòe', 'Áo dài Việt Nam']);
  await evidence(page, 'TC-175', 2);
});
