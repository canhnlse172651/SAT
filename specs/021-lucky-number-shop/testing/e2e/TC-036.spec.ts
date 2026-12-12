import { expect, test } from '@playwright/test';
import { buyButton, buyUi, cell, closeOpened, confirmBox, evidence, newHv, openLucky, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-8.1] TC-036 xu spent in another tab: "Bạn không đủ xu để mua các số này.", balance shown 0 xu, no ticket', async ({ browser }) => {
  test.setTimeout(90_000);
  const a = await newHv(browser);
  await wallet(a.page, 500);
  await openLucky(a.page);
  const b = await a.ctx.newPage();
  await openLucky(b);
  // 1. A buys 一 – 五
  await buyUi(a.page, [1, 2, 3, 4, 5]);
  // 2. B (not reloaded): 六 → "Mua" → "Xác nhận mua"
  await cell(b, 6).click();
  await buyButton(b).click();
  await confirmBox(b).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(b.locator('.lucky-select__msg')).toHaveText('Bạn không đủ xu để mua các số này.');
  await expect(b.getByText('Số dư: 0 xu', { exact: true })).toBeVisible();
  const s = await state(b);
  expect(s.open.tickets).toEqual([1, 2, 3, 4, 5]);
  expect(s.balance).toBe(0);
  await evidence(b, 'TC-036');
});
