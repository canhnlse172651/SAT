/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { api, call, claimMission, closeOpened, gv, newHv, presetMissions, rid, serverCatchUp, serverClockReset, startRun, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.8] TC-197 mỗi thao tác đúng một giao dịch; không cách nào khác đổi số dư', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  try {
    await wallet(page, { balance: 1000 });
    await presetMissions(page, ['topic@nha-hang', 'temple', 'run-1'], [0, 0, 1]); // "Chơi 1 lượt Chạy cùng chibi" đã xong
    // 1. lượt chơi, mua 1 món, cược, 1 số may mắn, cúng dường 10, 1 thưởng nhiệm vụ
    const r = (await startRun(page, { mode: '3d', level: 1 })).body;
    await serverCatchUp(page, 12_000);
    await api(page, 'POST', `/api/game/runs/${r.runId}/result`, { submissionId: rid(), endedAt: new Date(Date.parse(r.startedAt) + 10_000).toISOString(), activeMs: 10_000, coins: 10, distance: 80, endReason: 'ended', answers: [] });
    await api(page, 'POST', '/api/store/purchases', { itemId: 'hat:cap', price: 150, requestId: rid() });
    await api(page, 'POST', '/api/game/quiz/rounds', { level: 1, bet: 10, sound: false, requestId: rid() });
    const lucky = await api(page, 'GET', '/api/lucky');
    await api(page, 'POST', '/api/lucky/tickets', { day: lucky.open.day, numbers: [7], requestId: rid() });
    await api(page, 'POST', '/api/temple/offerings', { requestId: rid(), amount: 10 });
    expect((await claimMission(page, 'hard')).status).toBeLessThan(300);
    // 2.
    const tx = ((await api(page, 'GET', '/api/game/transactions')).items as any[]).slice().reverse(); // oldest first
    console.log(JSON.stringify(tx.map((t) => [t.kind, t.amount, t.balanceAfter, t.label])));
    expect(tx.map((t) => t.kind)).toEqual(['run3d', 'purchase', 'quizBet', 'luckyBuy', 'offering', 'mission']);
    let bal = 1000;
    for (const t of tx) {
      bal += t.amount;
      expect(t.balanceAfter, t.kind).toBe(bal);
    }
    const w = (await api(page, 'GET', '/api/game')).wallet;
    expect(w.balance).toBe(bal);
    // 3. thử các cách lạ (HV và GV)
    const g = await gv(browser);
    const odd: [any, string, string, unknown][] = [
      [page, 'POST', '/api/game/wallet', { balance: 99999 }], [page, 'PUT', '/api/game/wallet', { balance: 99999 }], [page, 'POST', '/api/game/coins', { amount: 1000 }],
      [page, 'POST', '/api/game/topup', { amount: 1000 }], [page, 'POST', '/api/game/transfer', { toUserId: g.page ? '6b11419a21a606251bda3364' : '', amount: 10 }],
      [page, 'POST', '/api/store/refunds', { itemId: 'hat:cap' }], [page, 'POST', '/api/game/exchange', { amount: 10 }],
      [g.page, 'POST', '/api/game/grants', { amount: 100 }], [g.page, 'POST', '/api/store/grants', { amount: 100 }], [g.page, 'POST', '/api/dev/game/wallet', { balance: 99999 }],
      [g.page, 'GET', '/api/game', undefined], [g.page, 'GET', '/api/game/transactions', undefined],
    ];
    const res: string[] = [];
    for (const [p, m, path, b] of odd) {
      const x = await call(p, m, path, b);
      res.push(`${m} ${path} ${x.status}`);
      expect([400, 404], `${m} ${path}`).toContain(x.status);
    }
    console.log(res.join(' | '));
    expect((await api(page, 'GET', '/api/game')).wallet).toEqual(w);
  } finally {
    await serverClockReset(page);
  }
});
