import { expect, test } from '@playwright/test';
import { buyButton, choose, closeOpened, confirmBox, evidence, lucky, openLucky, seedHv, setVnTime, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-7.2] TC-032 "Hủy" closes the box, keeps the choice, takes no xu, writes no ticket', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await seedHv(browser, 2);
  await wallet(page, 1000);
  await setVnTime(page, '15:00:00');
  await openLucky(page);
  await choose(page, [38, 8, 18]);
  await buyButton(page).click();
  await confirmBox(page).getByRole('button', { name: 'Hủy' }).click();
  await expect(confirmBox(page)).toHaveCount(0);
  expect([...(await lucky(page)).selected].sort((a: number, b: number) => a - b)).toEqual([8, 18, 38]);
  const s = await state(page);
  expect(s.balance).toBe(1000);
  expect(s.open.tickets).toEqual([]);
  await expect(page.getByText('Số dư: 1.000 xu', { exact: true })).toBeVisible();
  await evidence(page, 'TC-032');
});
