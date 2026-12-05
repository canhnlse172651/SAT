import { expect, test } from '@playwright/test';
import { balanceOf, buyApi, call, closeOpened, drawNow, newHv, preset, sweep, wallet, winnersWith } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-11.3] TC-052 1.000 xu per winning ticket, once; nothing for losing tickets', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await wallet(page, 300);
  expect((await buyApi(page, [1, 2, 3])).status).toBe(201);
  await preset(page, winnersWith([2], [1, 3]));
  await drawNow(page);
  expect(await balanceOf(page)).toBe(1000);
  await sweep(page);
  await sweep(page);
  expect(await balanceOf(page)).toBe(1000);
  const tx = (await call(page, 'GET', '/api/game/transactions')).body.items.filter((x: { kind: string }) => x.kind === 'luckyWin');
  expect(tx).toHaveLength(1);
  expect(tx[0].amount).toBe(1000);
});
