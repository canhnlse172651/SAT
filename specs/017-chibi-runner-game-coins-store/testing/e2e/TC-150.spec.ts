import { expect, test } from '@playwright/test';
import { STORE_ITEMS } from '../../../../packages/shared/src/store';
import { api, call, closeOpened, newHv, rid, wallet } from './helpers';

test.afterAll(closeOpened);

// Run last / on a fresh server: concurrent wallet operations are a known failure (wallet.flush E11000).
test('[017:NFR-4] TC-150 50 lần mua song song: số dư không âm, trừ đúng tổng giá các món mới, không trừ hai lần', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  const { wallet: w0 } = await wallet(page, { balance: 1000 });
  const balance0 = w0?.balance ?? 1000;
  // only 34 items exist: the 50 purchases cycle through them (the last 16 repeat an item with their own requestId)
  const reqs = Array.from({ length: 50 }, (_, k) => STORE_ITEMS[k % STORE_ITEMS.length]!);
  const rs = await Promise.all(reqs.map((it) => call(page, 'POST', '/api/store/purchases', { itemId: it.id, price: it.defaultPrice, requestId: rid() })));
  const byStatus: Record<string, number> = {};
  for (const r of rs) byStatus[`${r.status} ${r.body?.error?.code ?? ''}`.trim()] = (byStatus[`${r.status} ${r.body?.error?.code ?? ''}`.trim()] ?? 0) + 1;
  console.log('statuses', JSON.stringify(byStatus));
  const s = await api(page, 'GET', '/api/store');
  const owned = (s.items as { id: string; owned: boolean; price: number }[]).filter((i) => i.owned);
  const tx = (await api(page, 'GET', '/api/game/transactions')).items as { amount: number; itemId: string }[];
  const spent = owned.reduce((n, i) => n + STORE_ITEMS.find((x) => x.id === i.id)!.defaultPrice, 0);
  console.log(JSON.stringify({ balance: s.balance, owned: owned.map((i) => i.id), spent, tx: tx.length }));
  expect(s.balance).toBeGreaterThanOrEqual(0);
  expect(balance0 - s.balance).toBe(spent);
  expect(tx.length).toBe(owned.length);
  expect(new Set(tx.map((t) => t.itemId)).size).toBe(tx.length);
  expect(Object.keys(byStatus).filter((k) => k.startsWith('5'))).toEqual([]);
});
