import { expect, test } from '@playwright/test';
import { buyApi, buyButton, buyUi, choose, closeOpened, confirmBox, evidence, newHv, openLucky, selectBar, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-8.3] TC-038 more than 10 tickets: refused "… Bạn còn mua được 3 số.", "Vé của tôi" 7 numbers, no xu taken', async ({ browser }) => {
  test.setTimeout(90_000);
  const a = await newHv(browser);
  await wallet(a.page, 2000);
  expect((await buyApi(a.page, [1, 2, 3, 4, 5])).status).toBe(201);
  await openLucky(a.page);
  const b = await a.ctx.newPage();
  await openLucky(b);
  await choose(b, [11, 12, 13, 14, 15]);
  await expect(selectBar(b).locator('.lucky-select__count')).toHaveText('Đã chọn 5/5');
  await buyUi(a.page, [6, 7]);
  await buyButton(b).click();
  await confirmBox(b).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(b.locator('.lucky-select__msg')).toHaveText('Mỗi lần quay số bạn chỉ mua được tối đa 10 số. Bạn còn mua được 3 số.');
  await expect(b.locator('.lucky-mine .lucky-list li')).toHaveCount(7);
  await expect(b.locator('.lucky-mine').getByText('7/10 số · 700 xu')).toBeVisible();
  await expect(selectBar(b).locator('.lucky-select__count')).toHaveText(/^Đã chọn \d+\/3$/);
  const s = await state(b);
  expect(s.balance).toBe(2000 - 700);
  expect(s.open.tickets).toHaveLength(7);
  await evidence(b, 'TC-038');
});
