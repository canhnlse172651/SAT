import { expect, test } from '@playwright/test';
import { buyButton, buyUi, cell, choose, closeOpened, confirmBox, evidence, newHv, openLucky, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-8.2] TC-037 a number bought in another tab: refused, the list updated, 三十八 "Đã mua" and unchosen, 四十 kept', async ({ browser }) => {
  test.setTimeout(90_000);
  const a = await newHv(browser);
  await wallet(a.page, 1000);
  await openLucky(a.page);
  const b = await a.ctx.newPage();
  await openLucky(b);
  await buyUi(a.page, [38]);
  await choose(b, [38, 40]);
  await buyButton(b).click();
  await confirmBox(b).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(b.locator('.lucky-select__msg')).toHaveText('Một số bạn chọn đã được mua trước đó cho lần quay số này. Danh sách đã được cập nhật.');
  await expect(cell(b, 38)).toHaveAttribute('data-state', 'bought');
  await expect(cell(b, 38)).toHaveAttribute('aria-selected', 'false');
  await expect(cell(b, 40)).toHaveAttribute('aria-selected', 'true');
  expect(await b.locator('.lucky-mine .lucky-list [lang="zh-Hans"]').allInnerTexts()).toEqual(['三十八']);
  const s = await state(b);
  expect(s.balance).toBe(900);
  expect(s.open.tickets).toEqual([38]);
  await evidence(b, 'TC-037');
});
