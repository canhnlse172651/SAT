import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, rid, serverCatchUp, serverClockReset, startRun, wallet } from './helpers';

test.afterAll(closeOpened);

// Run last / on a fresh server: concurrent wallet operations are a known failure (wallet.flush E11000).
test('[017:NFR-4] TC-152 20 kết quả song song: số dư = 500 + Σ credited, mỗi lượt cộng một lần', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  try {
    await wallet(page, { balance: 500, earnedToday: 0 });
    const runs: { runId: string; startedAt: string }[] = [];
    for (let k = 0; k < 20; k++) runs.push((await startRun(page, { level: 1 })).body); // 20 lượt hợp lệ (bắt đầu lần lượt)
    await serverCatchUp(page, 12_000);
    const rs = await Promise.all(
      runs.map((r) =>
        call(page, 'POST', `/api/game/runs/${r.runId}/result`, { submissionId: rid(), endedAt: new Date(Date.parse(r.startedAt) + 10_000).toISOString(), activeMs: 10_000, coins: 10, distance: 80, endReason: 'ended', answers: [] }),
      ),
    );
    const st: Record<string, number> = {};
    for (const x of rs) st[`${x.status} ${x.body?.error?.code ?? ''}`.trim()] = (st[`${x.status} ${x.body?.error?.code ?? ''}`.trim()] ?? 0) + 1;
    console.log('statuses', JSON.stringify(st));
    const credited = rs.filter((x) => x.status === 200).reduce((n, x) => n + x.body.credited, 0);
    const bal = (await api(page, 'GET', '/api/game')).wallet.balance;
    const tx = (await api(page, 'GET', '/api/game/transactions')).items as { amount: number; runId: string }[];
    console.log(JSON.stringify({ credited, bal, tx: tx.length, sumTx: tx.reduce((n, t) => n + t.amount, 0) }));
    for (const x of rs) expect(x.status).toBe(200);
    expect(bal).toBe(500 + credited);
    expect(tx.length).toBe(20);
    // `GET /api/game/transactions` has no runId (contract: at, kind, amount, balanceAfter): 20 "Lượt chơi" lines of 10 xu
    expect(tx.filter((t) => (t as { kind?: string }).kind === 'run3d' && t.amount === 10).length).toBe(20);
    expect(tx.reduce((n, t) => n + t.amount, 0)).toBe(credited);
  } finally {
    await serverClockReset(page);
  }
});
