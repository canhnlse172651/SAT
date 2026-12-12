import { expect, test } from '@playwright/test';
import { api, apiAnswer, apiBet, apiFifty, apiNext, apiQuit, apiSkip, balanceOf, call, closeOpened, key, newHv, reqId, serverClock, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 400_000 });

test('[018:NFR-5] [018:NFR-6] TC-102 50 yêu cầu song song, bộ giả mạo, 100 view trước chấm', async () => {
  const h = await newHv({ balance: 5000 });
  const rows = (await api(h.gvPage, 'GET', '/api/store/prices')).items as any[];
  const items = rows.slice(0, 25);
  // 1. 50 parallel bets / purchases (25 + 25)
  const reqs = await Promise.all([
    ...Array.from({ length: 25 }, () => call(h.page, 'POST', '/api/game/quiz/rounds', { level: 1, bet: 10, sound: false, requestId: reqId() })),
    ...items.map((it) => call(h.page, 'POST', '/api/store/purchases', { itemId: it.id, price: it.price ?? it.defaultPrice, requestId: reqId() })),
  ]);
  const codes = reqs.map((r) => r.status);
  console.log('statuses', JSON.stringify(codes.reduce<Record<number, number>>((a, s) => ({ ...a, [s]: (a[s] ?? 0) + 1 }), {})));
  const tx = await transactions(h.page);
  const debits = -tx.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0);
  const okBets = reqs.slice(0, 25).filter((r) => r.status < 300).length;
  const okBuys = reqs.slice(25).filter((r) => r.status < 300);
  const okBuyTotal = okBuys.reduce((s, r) => s + (r.body.price ?? 0), 0);
  const bal = await balanceOf(h.page);
  console.log('bets ok', okBets, 'buys ok', okBuys.length, 'debits', debits, 'balance', bal);
  expect(codes.every((s) => s < 500), '0 lỗi 5xx').toBe(true);
  expect(okBets).toBe(1);
  expect(bal).toBeGreaterThanOrEqual(0);
  expect(debits).toBe(okBets * 10 + okBuyTotal);
  expect(bal).toBe(5000 - debits);
  // 2. forged requests on the open round
  const lobby = await api(h.page, 'GET', '/api/game/quiz');
  const id = lobby.round.roundId;
  // the live countdown (remainingMs) moves between two reads; everything else of the round must stay the same
  const stable = (o: unknown) => JSON.stringify(o, (k, v) => (k === 'remainingMs' ? undefined : v));
  const before = stable(lobby.round);
  const forged = [
    await apiAnswer(h.page, id, 3, 0), // not shown yet
    await apiBet(h.page, 9),
    await call(h.page, 'POST', '/api/game/quiz/rounds', { level: 1, bet: 12.5, sound: false, requestId: reqId() }),
    await apiBet(h.page, -5),
    await apiBet(h.page, 999_999),
    await apiBet(h.page, 10), // round open
    await call(h.page, 'POST', '/api/game/quiz/rounds/0123456789abcdef01234567/answers', { i: 0, choice: 0 }),
  ];
  const other = await newHv({ balance: 100 });
  const ro = await apiBet(other.page, 10);
  forged.push(await apiAnswer(h.page, ro.body.roundId, 0, 0)); // another workspace's round
  console.log('forged', forged.map((r) => r.status).join(','));
  for (const f of forged.slice(0, 1)) expect(stable(f.body.question)).toBe(stable(lobby.round.question));
  for (const f of forged.slice(1)) expect(f.status).toBeGreaterThanOrEqual(400);
  expect(stable((await api(h.page, 'GET', '/api/game/quiz')).round)).toBe(before);
  expect(await balanceOf(h.page)).toBe(bal);
  // graded / late / second lifeline
  const k = await key(h.page);
  await apiFifty(h.page, id, 0);
  const f2 = await apiFifty(h.page, id, 0);
  expect(f2.body.fiftyUsed).toBe(true);
  await apiAnswer(h.page, id, 0, k.questions[0]!.correct);
  const again = await apiAnswer(h.page, id, 0, (k.questions[0]!.correct + 1) % 4);
  expect(again.body.question.graded.result).toBe('correct');
  await apiNext(h.page, id);
  await apiSkip(h.page, id, 1);
  await apiNext(h.page, id);
  const s2 = await apiSkip(h.page, id, 2);
  expect(s2.body.question.graded).toBeNull();
  await serverClock(h.page, 33_000);
  const late = await apiAnswer(h.page, id, 2, k.questions[2]!.correct);
  expect(late.body.question.graded.result).toBe('timeout');
  await apiQuit(h.page, id);
  // 3. 100 views before grading carry no answer key
  let views = 0;
  while (views < 100) {
    const r = await apiBet(h.page, 10);
    expect(r.status).toBe(201);
    let v = r.body;
    for (let i = 0; i < 20 && views < 100; i++) {
      if (i > 0) v = (await apiNext(h.page, v.roundId)).body;
      expect(JSON.stringify(v.question)).not.toMatch(/"correct(Index)?"/);
      expect(v.question.graded).toBeNull();
      views++;
      const kk = await key(h.page);
      v = (await apiAnswer(h.page, v.roundId, i, kk.questions[i]!.correct)).body;
    }
    if (v.status === 'active') await apiQuit(h.page, v.roundId);
  }
  expect(views).toBe(100);
});
