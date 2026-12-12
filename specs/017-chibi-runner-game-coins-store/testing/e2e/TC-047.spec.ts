import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, serverClockReset, startRun } from './helpers';

test.afterAll(closeOpened);

// QA 2026-12-04: activeMs 40 000 sau khi dời đồng hồ máy chủ 41 giây (2 câu cần ≥ 40 giây chạy).
test('[017:AC-7.1] TC-047 lượt 3D: cộng xu nhặt + 5 × câu đúng', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  try {
    const r = await startRun(page, { level: 1, sound: false });
    expect(r.status).toBe(201);
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 41_000 });
    const q = r.body.questions;
    const res = await call(page, 'POST', `/api/game/runs/${r.body.runId}/result`, {
      submissionId: crypto.randomUUID(),
      endedAt: new Date(Date.parse(r.body.startedAt) + 40_000).toISOString(),
      activeMs: 40_000,
      coins: 14,
      distance: 300,
      endReason: 'ended',
      answers: [
        { i: 0, choice: q[0].correct },
        { i: 1, choice: q[1].correct },
      ],
    });
    console.log(res.status, JSON.stringify(res.body));
    expect(res.status).toBe(200);
    expect(res.body.credited).toBe(24);
    expect(res.body.wallet.balance).toBe(24);
    const g = await api(page, 'GET', '/api/game');
    expect(g.wallet.balance).toBe(24);
    expect(g.wallet.earnedToday).toBe(24);
  } finally {
    await serverClockReset(page);
  }
});
