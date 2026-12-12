import { expect, test } from '@playwright/test';
import { buyButton, cell, closeOpened, confirmBox, dmy, evidence, newHv, openLucky, state, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-1.2] TC-002 an HV in no class uses S28 like any HV', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser); // created without any class
  await wallet(page, 200);
  await openLucky(page);
  const day = (await state(page)).open.day as string;
  await cell(page, 1).click();
  await buyButton(page).click();
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(page.locator('.lucky-select__msg')).toHaveText(`Đã mua 1 số cho lần quay số 20:00 · ${dmy(day)}.`);
  await evidence(page, 'TC-002');
});
