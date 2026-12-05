import { expect, test } from '@playwright/test';
import { buyUi, closeOpened, coinHistory, drawNow, evidence, newHv, openLucky, openMap, preset, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-13.1] TC-060 "Lịch sử xu": "Mua số may mắn (3 số)" −300 xu and "Trúng số may mắn (1 số)" +1.000 xu, time and balance', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser);
  await wallet(page, 500);
  await openLucky(page);
  await buyUi(page, [8, 18, 38]);
  await preset(page, winnersWith([38], [8, 18]));
  await drawNow(page);
  await openMap(page);
  const { rows } = await coinHistory(page);
  console.log(JSON.stringify(rows));
  expect(rows).toHaveLength(2);
  const buy = rows.find((r) => r.label === 'Mua số may mắn (3 số)')!;
  const win = rows.find((r) => r.label === 'Trúng số may mắn (1 số)')!;
  expect(buy.amount).toBe('−300 xu');
  expect(win.amount).toBe('+1.000 xu');
  expect(buy.text).toMatch(/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/);
  expect(win.text).toMatch(/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/);
  expect(buy.text).toContain('Số dư 200 xu');
  expect(win.text).toContain('Số dư 1.200 xu');
  await evidence(page, 'TC-060');
});
