/* eslint-disable @typescript-eslint/no-explicit-any -- untyped API bodies */
import { expect, test } from '@playwright/test';
import { api, call, closeOpened, gvPage, newHv, preset, reqId, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-11.3] TC-055 4 claims + Store 60 + bet 20 + 1 lucky number + offering 30 at once: each once, never below 0, balance = history', async ({ browser }) => {
  test.setTimeout(120_000);
  // an item at 60 xu (T28 price set by the GV of the workspace)
  const gv = await gvPage(browser);
  const prices = await api(gv.page, 'GET', '/api/store/prices');
  const cap = prices.items.find((x: any) => (x.id ?? x.itemId) === 'hat:cap');
  console.log('price row', JSON.stringify(cap));
  await api(gv.page, 'PUT', '/api/store/prices/hat:cap', { price: 60, ...(cap?.version !== undefined ? { expectedVersion: cap.version } : {}) });

  const { page } = await newHv(browser);
  await wallet(page, 200, 0);
  const t = await preset(page, ['topic@khach-san', 'temple', 'run-1'], [5, 2, 1]);
  const lucky = await api(page, 'GET', '/api/lucky');
  const ops = await Promise.all([
    ...['easy', 'medium', 'hard', 'bonus'].map((slot) => call(page, 'POST', '/api/missions/claims', { day: t.day, slot })),
    call(page, 'POST', '/api/store/purchases', { itemId: 'hat:cap', price: 60, requestId: reqId() }),
    call(page, 'POST', '/api/game/quiz/rounds', { level: 1, bet: 20, sound: false, requestId: reqId() }),
    call(page, 'POST', '/api/lucky/tickets', { day: lucky.open.day, numbers: [7], requestId: reqId() }),
    call(page, 'POST', '/api/temple/offerings', { requestId: reqId(), amount: 30 }),
  ]);
  console.log(ops.map((o) => `${o.status} ${JSON.stringify(o.body).slice(0, 160)}`).join('\n'));
  for (const o of ops) expect(o.status, JSON.stringify(o.body)).not.toBe(500);
  const [ce, cm, ch, cb, buy, bet, tick, off] = ops;
  const credits = [ce, cm, ch, cb].filter((o) => o!.status === 200 && o!.body.result === 'claimed').reduce((s, o) => s + o!.body.amount, 0);
  const debits = (buy!.status < 300 ? 60 : 0) + (bet!.status < 300 ? 20 : 0) + (tick!.status < 300 ? 100 : 0) + (off!.status < 300 ? 30 : 0);
  const home = await api(page, 'GET', '/api/game');
  const tx = (await api(page, 'GET', '/api/game/transactions')).items;
  console.log('credits', credits, 'debits', debits, 'balance', home.wallet.balance, JSON.stringify(tx));
  expect(credits).toBe(170); // claims never fail on balance
  expect(home.wallet.balance).toBeGreaterThanOrEqual(0);
  expect(home.wallet.balance).toBe(200 + credits - debits);
  const sum = tx.reduce((s: number, x: any) => s + (x.amount ?? x.delta ?? 0), 0);
  console.log('history sum', sum);
  // the transactions after the dev wallet preset add up to the change
  expect(sum).toBe(credits - debits);
  // restore the item's price
  const again = await api(gv.page, 'GET', '/api/store/prices');
  const row = again.items.find((x: any) => (x.id ?? x.itemId) === 'hat:cap');
  await call(gv.page, 'POST', '/api/store/prices/hat:cap/restore', row?.version !== undefined ? { expectedVersion: row.version } : {});
});
