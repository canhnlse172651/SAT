import { expect, test } from '@playwright/test';
import { cell, closeOpened, evidence, historyBox, newHv, openLucky, rulesBox, selectBar, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-7.5] TC-035 below 100 xu: "Bạn cần ít nhất 100 xu …", cells still choosable, other parts open', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await wallet(page, 99);
  await openLucky(page);
  const need = 'Bạn cần ít nhất 100 xu để mua một số. Chơi trò chơi để nhận thêm xu.';
  await expect(selectBar(page).getByText(need, { exact: true })).toBeVisible();
  await evidence(page, 'TC-035', 1);
  await cell(page, 1).click();
  await expect(cell(page, 1)).toHaveAttribute('aria-selected', 'true');
  await expect(selectBar(page).getByText('Bạn cần thêm 1 xu để mua các số đã chọn.', { exact: true })).toBeVisible();
  await cell(page, 1).click();
  await expect(selectBar(page).getByText(need, { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Vé của tôi' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Kết quả mới nhất' })).toBeVisible();
  await page.getByRole('button', { name: 'Lịch sử quay số' }).click();
  await expect(historyBox(page)).toBeVisible();
  await historyBox(page).getByRole('button', { name: 'Đóng' }).click();
  await page.getByRole('button', { name: 'Cách chơi' }).click();
  await expect(rulesBox(page)).toBeVisible();
  await rulesBox(page).getByRole('button', { name: 'Tôi đã hiểu' }).click();
  await expect(rulesBox(page)).toHaveCount(0);
});
