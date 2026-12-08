import { expect, test } from '@playwright/test';
import { api, balanceOf, buyApi, call, closeOpened, newHv, reqId, setVnTimeOn, state, sweep, wallet } from './helpers';

test.afterEach(closeOpened);

test('[021:NFR-5] TC-079 parallel and repeated purchases: ≤ 10 tickets, no duplicate, never negative, debits = successes, no double debit, no 5xx, the draw still completes', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await api(page, 'POST', '/api/dev/game/vocabulary', { preset: 'sample' });
  await wallet(page, 3000);
  const day = (await state(page)).open.day as string;
  // 1. 20 purchases at once (overlapping numbers)
  const r1 = await Promise.all(Array.from({ length: 20 }, (_, i) => buyApi(page, [1 + (i % 12), 13 + (i % 3)], reqId(), day)));
  let s = await state(page);
  const t1 = s.open.tickets as number[];
  console.log('20 parallel:', r1.map((r) => r.status).join(','), 'tickets', t1.join(','));
  for (const r of r1) expect(r.status, `lucky purchase: ${JSON.stringify(r.body).slice(0, 200)}`).toBeLessThan(500);
  expect(t1.length).toBeLessThanOrEqual(10);
  expect(new Set(t1).size).toBe(t1.length);
  expect(s.balance).toBe(3000 - 100 * t1.length);
  // 2. 50 mixed: lucky purchases (all refused now: full or taken), Store purchases, 018 bets
  await wallet(page, 3000);
  const store = await api(page, 'GET', '/api/store');
  const items = (store.items as { id: string; price: number; owned: boolean }[]).filter((i) => !i.owned);
  const ops = Array.from({ length: 50 }, (_, i) => {
    if (i % 3 === 0) return { kind: 'lucky', p: buyApi(page, [90 + (i % 10)], reqId(), day) };
    if (i % 3 === 1) {
      const it = items[i % items.length]!;
      return { kind: 'store', price: it.price, p: call(page, 'POST', '/api/store/purchases', { itemId: it.id, price: it.price, requestId: reqId() }) };
    }
    return { kind: 'bet', p: call(page, 'POST', '/api/game/quiz/rounds', { level: 1, bet: 10, sound: false, requestId: reqId() }) };
  });
  const out = await Promise.all(ops.map(async (o) => ({ ...o, r: await o.p })));
  let spent = 0;
  for (const o of out) if (o.r.status < 300) spent += o.kind === 'lucky' ? 100 : o.kind === 'store' ? (o as { price: number }).price : 10;
  const bal = await balanceOf(page);
  console.log('mixed ok', out.filter((o) => o.r.status < 300).map((o) => o.kind).join(','), 'spent', spent, 'balance', bal);
  console.log('mixed statuses', out.map((o) => `${o.kind}:${o.r.status}`).join(','));
  for (const o of out) expect(o.r.status, `${o.kind}: ${JSON.stringify(o.r.body).slice(0, 200)}`).toBeLessThan(500);
  expect(bal).toBeGreaterThanOrEqual(0);
  expect(bal).toBe(3000 - spent);
  // 3. one request sent 20 times
  s = await state(page);
  const room = 10 - (s.open.tickets as number[]).length;
  if (room > 0) {
    const free = Array.from({ length: 100 }, (_, i) => i + 1).find((n) => !(s.open.tickets as number[]).includes(n))!;
    const R = reqId();
    const before = await balanceOf(page);
    const rs = await Promise.all(Array.from({ length: 20 }, () => buyApi(page, [free], R, day)));
    console.log('repeat', rs.map((r) => r.status).join(','));
    for (const r of rs) expect(r.status, JSON.stringify(r.body).slice(0, 200)).toBeLessThan(500);
    expect(await balanceOf(page)).toBe(before - 100);
  } else {
    const R = reqId();
    const before = await balanceOf(page);
    const rs = await Promise.all(Array.from({ length: 20 }, () => buyApi(page, [99], R, day)));
    for (const r of rs) expect(r.status, JSON.stringify(r.body).slice(0, 200)).toBeLessThan(500);
    expect(await balanceOf(page)).toBe(before);
  }
  // 4. 20:00:05 of that day → Quét → GET /api/lucky: the draw is done (10 winners), the HV's tickets are settled
  const mine = (await state(page)).open.tickets as number[];
  await setVnTimeOn(page, day, '20:00:05');
  await sweep(page);
  const after = await state(page);
  console.log('after draw', JSON.stringify(after.latest).slice(0, 300));
  expect(after.latest.status).toBe('done');
  expect(after.latest.day).toBe(day);
  expect(after.latest.winners).toHaveLength(10);
  expect(new Set(after.latest.winners).size).toBe(10);
  expect([...after.latest.numbers].sort((p: number, q: number) => p - q)).toEqual([...mine].sort((p, q) => p - q));
  for (const n of after.latest.wins as number[]) expect(after.latest.winners).toContain(n);
  expect([...after.latest.wins].sort((p: number, q: number) => p - q)).toEqual((after.latest.numbers as number[]).filter((n) => (after.latest.winners as number[]).includes(n)).sort((p, q) => p - q));
});
