import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, reqId, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-12.3] TC-123 Song song: cược 100, mua 1 số may mắn, cúng dường 50, nhận thưởng nhiệm vụ — mỗi thao tác một lần, số dư không âm, sổ xu liên tục', async () => {
  const h = await newHv({ balance: 300 });
  const t = await api(h.page, 'POST', '/api/dev/missions', { ids: ['topic@khach-san', 'temple', 'quiz-1'], progress: [0, 0, 1], boxSeen: true });
  const slot = t.missions.find((m: any) => m.id === 'quiz-1').slot;
  const lucky = await api(h.page, 'GET', '/api/lucky');
  const day = lucky.open?.day;
  expect(day, JSON.stringify(lucky).slice(0, 300)).toBeTruthy();
  const res = await Promise.all([
    call(h.page, 'POST', '/api/game/quiz/rounds', { level: 1, bet: 100, sound: false, requestId: reqId() }),
    call(h.page, 'POST', '/api/lucky/tickets', { day, numbers: [7], requestId: reqId() }),
    call(h.page, 'POST', '/api/temple/offerings', { amount: 50, requestId: reqId() }),
    call(h.page, 'POST', '/api/missions/claims', { day: t.day, slot }),
  ]);
  console.log('statuses', res.map((r) => `${r.status} ${r.body?.error?.code ?? ''}`).join(' | '));
  for (const r of res) expect(r.status, JSON.stringify(r.body).slice(0, 300)).toBeLessThan(500);
  const tx = (await transactions(h.page)).slice().reverse();
  let bal = 300;
  for (const x of tx) {
    bal += x.amount;
    expect(x.balanceAfter, JSON.stringify(x)).toBe(bal);
    expect(bal).toBeGreaterThanOrEqual(0);
  }
  const game = await api(h.page, 'GET', '/api/game');
  expect(game.wallet?.balance ?? game.balance).toBe(bal);
  const kinds = tx.map((x) => x.kind).sort();
  console.log('ledger', kinds.join(','), 'final', bal);
  expect(new Set(kinds).size).toBe(kinds.length);
});
