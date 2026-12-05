import { expect, test } from '@playwright/test';
import { buyButton, choose, closeOpened, confirmBox, dmy, evidence, openLucky, seedHv, setVnTime, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-7.1] TC-031 "Xác nhận mua số": draw, 3 numbers, "3 số × 100 xu = 300 xu", prize and no-refund lines, "Hủy", "Xác nhận mua"', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2);
  await wallet(page, 1000);
  await setVnTime(page, '15:00:00');
  await openLucky(page);
  const day = (await state(page)).open.day as string;
  await choose(page, [38, 8, 18]);
  await buyButton(page).click();
  const box = confirmBox(page);
  await expect(box).toBeVisible();
  await expect(box.getByText(`Lần quay số: 20:00 · ${dmy(day)}`, { exact: true })).toBeVisible();
  expect(await box.locator('.lucky-list [lang="zh-Hans"]').allInnerTexts()).toEqual(['八', '十八', '三十八']);
  await expect(box.getByText('3 số × 100 xu = 300 xu', { exact: true })).toBeVisible();
  await expect(box.getByText('Mỗi số trúng nhận 1.000 xu.', { exact: true })).toBeVisible();
  await expect(box.getByText('Xu được trừ ngay khi xác nhận và không được hoàn lại.', { exact: true })).toBeVisible();
  await expect(box.getByRole('button', { name: 'Hủy' })).toBeVisible();
  await expect(box.getByRole('button', { name: 'Xác nhận mua' })).toBeVisible();
  await evidence(page, 'TC-031');
});
