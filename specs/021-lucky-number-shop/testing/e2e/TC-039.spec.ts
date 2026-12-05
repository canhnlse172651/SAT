import { expect, test } from '@playwright/test';
import { addDays, advance, buyButton, call, cell, closeOpened, confirmBox, dmy, evidence, newHv, openLucky, setVnTime, state, vnDay, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-8.4] TC-039 confirming after 20:00: "Lần quay số ngày … đã đóng lúc 20:00. …", nothing taken, S28 on tomorrow', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page, id } = await newHv(browser);
  await wallet(page, 500);
  await openLucky(page); // rules box closed beforehand
  const t = await setVnTime(page, '19:59:45');
  const day = vnDay(t);
  await openLucky(page);
  await cell(page, 1).click();
  await buyButton(page).click();
  await expect(confirmBox(page)).toBeVisible();
  await advance(page, 20_000);
  await confirmBox(page).getByRole('button', { name: 'Xác nhận mua' }).click();
  await expect(page.locator('.lucky-select__msg')).toHaveText(
    `Lần quay số ngày ${dmy(day)} đã đóng lúc 20:00. Hãy mua lại cho lần quay số ngày ${dmy(addDays(day, 1))}.`,
  );
  await expect(cell(page, 1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.lucky-draw__day')).toHaveText(`Ngày mai · ${dmy(addDays(day, 1))}`, { timeout: 5000 });
  const s = await state(page);
  expect(s.balance).toBe(500);
  expect(s.open.tickets).toEqual([]);
  const g = await call(page, 'GET', '/api/game/transactions');
  expect(g.body.items.filter((x: { kind: string }) => x.kind === 'luckyBuy')).toHaveLength(0);
  void id;
  await evidence(page, 'TC-039');
});
