import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, rid, serverCatchUp, serverClockReset, startRun } from './helpers';

test.afterAll(closeOpened);

test('[017:NFR-4] TC-151 cùng submissionId × 5 song song: cộng đúng một lần', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  try {
    const r = await startRun(page, { mode: '3d', level: 1 });
    await serverCatchUp(page, 12_000);
    const body = { submissionId: rid(), endedAt: new Date(Date.parse(r.body.startedAt) + 10_000).toISOString(), activeMs: 10_000, coins: 10, distance: 80, endReason: 'ended', answers: [] };
    const rs = await Promise.all(Array.from({ length: 5 }, () => call(page, 'POST', `/api/game/runs/${r.body.runId}/result`, body)));
    console.log(rs.map((x) => `${x.status} ${JSON.stringify(x.body)}`).join('\n'));
    for (const x of rs) expect(x.status).toBe(200);
    expect(new Set(rs.map((x) => x.body.credited)).size).toBe(1);
    // soft: the test still fails on a wrong flag; the credit-once checks below still run and are reported
    expect.soft(rs.filter((x) => x.body.replayed === false).length, 'replayed false').toBe(1);
    expect.soft(rs.filter((x) => x.body.replayed === true).length, 'replayed true').toBe(4);
    expect((await api(page, 'GET', '/api/game')).wallet.balance).toBe(rs[0]!.body.credited);
    expect(((await api(page, 'GET', '/api/game/transactions')).items as unknown[]).length).toBe(1);
  } finally {
    await serverClockReset(page);
  }
});
