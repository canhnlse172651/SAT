import { type Page, expect, test } from '@playwright/test';
import { buyButton, choose, closeOpened, confirmBox, drawNow, evidence, newHv, openLucky, preset, settleBoxes, waitLoaded, wallet } from './helpers';

test.afterEach(closeOpened);

const hanzi = (page: Page, sel: string) => page.locator(`${sel} [lang="zh-Hans"]`).allInnerTexts();

test('[021:AC-3.5] TC-017 the box, the tickets and the winners are listed in ascending order', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await wallet(page, 500);
  await openLucky(page);
  await choose(page, [38, 8, 18]);
  await buyButton(page).click();
  await expect(confirmBox(page)).toBeVisible();
  expect(await hanzi(page, '[role="dialog"] .lucky-list')).toEqual(['八', '十八', '三十八']);
  await evidence(page, 'TC-017', 'confirm');
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(page.locator('.lucky-select__msg')).toContainText('Đã mua 3 số');
  expect(await hanzi(page, '.lucky-mine .lucky-list')).toEqual(['八', '十八', '三十八']);
  // the winners given out of order
  await preset(page, [90, 38, 3, 77, 18, 55, 41, 99, 64, 12]);
  await drawNow(page);
  await page.reload();
  await waitLoaded(page);
  await settleBoxes(page);
  expect(await hanzi(page, '.lucky-latest .lucky-list[aria-label="Số trúng thưởng"]')).toEqual(['三', '十二', '十八', '三十八', '四十一', '五十五', '六十四', '七十七', '九十', '九十九']);
  expect(await hanzi(page, '.lucky-latest .lucky-list[aria-label="Số của bạn"]')).toEqual(['八', '十八', '三十八']);
  await evidence(page, 'TC-017', 'result');
});
