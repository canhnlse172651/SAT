import { expect, test } from '@playwright/test';
import {
  buyButton, cell, choose, closeOpened, coinHistory, confirmBox, dmy, evidence, newHv, openLucky, openMap, selectBar, setVnTime, state, wallet,
} from './helpers';

test.afterEach(closeOpened);

test('[021:AC-7.3] TC-033 "Xác nhận mua": "Đã mua 3 số …", 950 xu, "Đã mua" cells, "Vé của tôi", "Đã chọn 0/7", one "Lịch sử xu" row', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await wallet(page, 1250);
  await setVnTime(page, '15:00:00');
  await openLucky(page);
  const day = (await state(page)).open.day as string;
  await choose(page, [8, 18, 38]);
  await buyButton(page).click();
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(page.locator('.lucky-select__msg')).toHaveText(`Đã mua 3 số cho lần quay số 20:00 · ${dmy(day)}.`);
  await expect(page.getByText('Số dư: 950 xu', { exact: true })).toBeVisible();
  for (const n of [8, 18, 38]) await expect(cell(page, n)).toHaveAttribute('data-state', 'bought');
  expect(await page.locator('.lucky-mine .lucky-list [lang="zh-Hans"]').allInnerTexts()).toEqual(['八', '十八', '三十八']);
  await expect(selectBar(page).locator('.lucky-select__count')).toHaveText('Đã chọn 0/7');
  await expect(page.locator('.lucky-grid [aria-selected="true"]')).toHaveCount(0);
  await evidence(page, 'TC-033', 's28');
  // 2. "Lịch sử xu"
  await openMap(page);
  const { rows } = await coinHistory(page);
  const lucky = rows.filter((r) => r.label.startsWith('Mua số may mắn'));
  expect(lucky).toHaveLength(1);
  expect(lucky[0]!.label).toBe('Mua số may mắn (3 số)');
  expect(lucky[0]!.amount).toBe('−300 xu');
  await evidence(page, 'TC-033', 'history');
});
