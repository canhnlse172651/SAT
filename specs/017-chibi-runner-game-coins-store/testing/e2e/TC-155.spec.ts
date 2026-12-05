import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, rid, serverCatchUp, serverClockReset, startRun, wallet } from './helpers';

test.afterAll(closeOpened);

test('[017:NFR-5] TC-155 đã đạt 300 xu hôm nay: lượt hợp lệ 72 xu cộng 0', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  try {
    await wallet(page, { balance: 0, earnedToday: 300 });
    const r = (await startRun(page, { mode: '3d', level: 1 })).body;
    await serverCatchUp(page, 40_000);
    const out = await call(page, 'POST', `/api/game/runs/${r.runId}/result`, {
      submissionId: rid(), endedAt: new Date(Date.parse(r.startedAt) + 38_000).toISOString(), activeMs: 38_000, coins: 72, distance: 330, endReason: 'ended', answers: [],
    });
    console.log(out.status, JSON.stringify(out.body));
    expect(out.status).toBe(200);
    expect(out.body.credited).toBe(0);
    expect((await api(page, 'GET', '/api/game')).wallet.balance).toBe(0);
  } finally {
    await serverClockReset(page);
  }
});
