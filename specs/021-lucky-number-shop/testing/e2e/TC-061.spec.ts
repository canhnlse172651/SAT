import { expect, test } from '@playwright/test';
import { api, balanceOf, buyApi, call, closeOpened, newHv, reqId, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:AC-13.2] TC-061 lucky purchase, Store purchase and an 018 bet at the same time: each once or refused, never negative', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser);
  await api(page, 'POST', '/api/dev/game/vocabulary', { preset: 'sample' }); // VOC30
  await wallet(page, 1000);
  const store = await api(page, 'GET', '/api/store');
  const item = store.items.filter((i: { owned: boolean; price: number }) => !i.owned && i.price <= 1000).sort((a: { price: number }, b: { price: number }) => b.price - a.price)[0];
  expect(item, 'an affordable Store item').toBeTruthy();
  const [lucky, buy, bet] = await Promise.all([
    buyApi(page, [1, 2, 3, 4, 5]),
    call(page, 'POST', '/api/store/purchases', { itemId: item.id, price: item.price, requestId: reqId() }),
    call(page, 'POST', '/api/game/quiz/rounds', { level: 1, bet: 400, sound: false, requestId: reqId() }),
  ]);
  console.log('lucky', lucky.status, 'store', buy.status, item.price, 'bet', bet.status);
  let spent = 0;
  if (lucky.status === 201) spent += 500;
  else expect(lucky.status).toBe(409);
  if (buy.status < 300) spent += item.price;
  else expect([400, 409]).toContain(buy.status);
  if (bet.status < 300) spent += 400;
  else expect([400, 409]).toContain(bet.status);
  const end = await balanceOf(page);
  expect(end).toBeGreaterThanOrEqual(0);
  expect(end).toBe(1000 - spent);
  // each applied once: one ledger row per successful operation
  const tx = (await call(page, 'GET', '/api/game/transactions')).body.items as { kind: string }[];
  expect(tx.filter((t) => t.kind === 'luckyBuy')).toHaveLength(lucky.status === 201 ? 1 : 0);
  expect(tx.filter((t) => t.kind === 'quizBet')).toHaveLength(bet.status < 300 ? 1 : 0);
});
