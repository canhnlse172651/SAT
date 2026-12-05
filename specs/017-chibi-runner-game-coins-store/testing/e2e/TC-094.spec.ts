/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-10.8] TC-094 cùng requestId × 5 trừ một lần; requestId khác nhau × 5: một 201, còn lại ALREADY_OWNED', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 1000 });
  const rid = crypto.randomUUID();
  const same = await Promise.all(Array.from({ length: 5 }, () => call(page, 'POST', '/api/store/purchases', { itemId: 'shoes:leather', price: 200, requestId: rid })));
  console.log('same', same.map((r) => r.status + ' ' + (r.body?.error?.code ?? '')).join(', '));
  for (const r of same) expect(r.status).toBe(201);
  // cùng kết quả (chỉ cờ "replayed" của lần phát lại khác)
  const core = (b: any) => ({ ...b, replayed: undefined });
  for (const r of same) expect(core(r.body)).toEqual(core(same[0]!.body));
  expect(same.filter((r) => r.body.replayed === false).length).toBe(1);
  const diff = await Promise.all(Array.from({ length: 5 }, () => call(page, 'POST', '/api/store/purchases', { itemId: 'shoes:slippers', price: 100, requestId: crypto.randomUUID() })));
  console.log('diff', diff.map((r) => r.status + ' ' + (r.body?.error?.code ?? '')).join(', '));
  expect(diff.filter((r) => r.status === 201).length).toBe(1);
  for (const r of diff.filter((x) => x.status !== 201)) {
    expect(r.status).toBe(409);
    expect(r.body.error.code).toBe('ALREADY_OWNED');
  }
  const s = await api(page, 'GET', '/api/store');
  expect(s.balance).toBe(1000 - 200 - 100);
  expect(((await api(page, 'GET', '/api/game/transactions')).items as any[]).length).toBe(2);
});
