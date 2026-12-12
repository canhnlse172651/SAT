import { expect, test } from '@playwright/test';
import { api, balanceOf, call, closeOpened, newHv, reqId, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-12.3] TC-078 Song song: đặt cược 600 và mua món giá 600 với số dư 1.000 → đúng một thành công, số dư 400', async () => {
  const h = await newHv({ balance: 1000 });
  // GV sets one item's price to 600 (T28)
  const rows = (await api(h.gvPage, 'GET', '/api/store/prices')).items as any[];
  const row = rows.find((r) => r.tier !== 'premium') ?? rows[0];
  await api(h.gvPage, 'PUT', `/api/store/prices/${row.id}`, { price: 600, expectedVersion: row.version ?? 0 });
  const [b, p] = await Promise.all([
    call(h.page, 'POST', '/api/game/quiz/rounds', { level: 1, bet: 600, sound: false, requestId: reqId() }),
    call(h.page, 'POST', '/api/store/purchases', { itemId: row.id, price: 600, requestId: reqId() }),
  ]);
  console.log('bet', b.status, b.body?.error?.code ?? '', '| purchase', p.status, p.body?.error?.code ?? '');
  const ok = [b, p].filter((r) => r.status < 300);
  expect([b.status, p.status].every((s) => s < 500), `không có lỗi 5xx: ${b.status} ${p.status}`).toBe(true);
  expect(ok).toHaveLength(1);
  const bal = await balanceOf(h.page);
  expect(bal).toBe(400);
  const tx = await transactions(h.page);
  expect(tx.reduce((s, t) => s + t.amount, 0)).toBe(-600);
});
