import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { api, call, closeOpened, newHv, rid, serverCatchUp, serverClockReset, startRun, wallet } from './helpers';

test.afterAll(closeOpened);

// SAT_QA_LOG = the hermetic server's stdout (pino JSON lines).
// V26-96 / QA 2026-12-04: 8 trường hợp (không còn tooFast / modeMismatch của lượt đơn giản).
test('[017:NFR-5] TC-153 kết quả không hợp lệ bị từ chối, ví và kỷ lục không đổi, log game.run.rejected', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await newHv(browser);
  await wallet(page, { balance: 100, best: 50 });
  const body = (r: { startedAt: string }, o: Record<string, unknown> = {}) => ({
    submissionId: rid(), endedAt: new Date(Date.parse(r.startedAt) + 10_000).toISOString(), activeMs: 10_000, coins: 5, distance: 80, endReason: 'ended', answers: [], ...o,
  });
  const out: string[] = [];
  const reject = async (p: Page, what: string, path: string, b: unknown, reason: string | null) => {
    const before = await api(p, 'GET', '/api/game');
    const r = await call(p, 'POST', path, b);
    out.push(`${what}: ${r.status} ${r.body?.error?.details?.reason ?? r.body?.error?.code}`);
    if (reason === null) expect(r.status, what).toBe(404);
    else {
      expect(r.status, what).toBe(422);
      // soft: a wrong reason still fails the test, the remaining cases are still checked and reported
      expect.soft(r.body.error.details?.reason, what).toBe(reason);
    }
    expect(await api(p, 'GET', '/api/game'), what).toEqual(before);
  };
  try {
    // 1. lượt không do hệ thống bắt đầu
    await reject(page, '1 ghost', '/api/game/runs/0123456789abcdef01234567/result', body({ startedAt: new Date().toISOString() }), null);
    // 3D runs (each its own) — server clock moved on 45 s so up to 40 s of play is plausible
    const runs = [];
    for (let k = 0; k < 7; k++) runs.push((await startRun(page, { level: 1 })).body);
    await serverCatchUp(page, 45_000);
    // 2. kết quả đã cộng, gửi lại với submissionId khác
    expect((await call(page, 'POST', `/api/game/runs/${runs[0].runId}/result`, body(runs[0]))).status).toBe(200);
    await reject(page, '2 again', `/api/game/runs/${runs[0].runId}/result`, body(runs[0]), 'notActive');
    // 3. câu đúng cho câu không được đưa ra (i ≥ 144)
    await reject(page, '3 unknown q', `/api/game/runs/${runs[1].runId}/result`, body(runs[1], { activeMs: 19_000, answers: [{ i: 144, choice: 0 }] }), 'unknownQuestion');
    // 4. > 2 xu mỗi giây
    await reject(page, '4 coins', `/api/game/runs/${runs[2].runId}/result`, body(runs[2], { coins: 25 }), 'tooManyCoins');
    // 5. activeMs 3600001
    await reject(page, '5 tooLong', `/api/game/runs/${runs[3].runId}/result`, body(runs[3], { activeMs: 3_600_001 }), 'tooLong');
    // 6. 3 câu trả lời (i 0, 1, 2) với activeMs 40000 — tối đa 2 câu trong 40 giây
    await reject(page, '6 3 answers', `/api/game/runs/${runs[4].runId}/result`, body(runs[4], { activeMs: 40_000, endedAt: new Date(Date.parse(runs[4].startedAt) + 40_000).toISOString(), answers: [0, 1, 2].map((i) => ({ i, choice: runs[4].questions[i].correct })) }), 'tooManyQuestions');
    // 7. distance quá lớn
    await reject(page, '7 distance', `/api/game/runs/${runs[5].runId}/result`, body(runs[5], { distance: 5000 }), 'tooFarDistance');
    // 8. activeMs > thời gian từ lúc bắt đầu
    await reject(page, '8 future', `/api/game/runs/${runs[6].runId}/result`, body(runs[6], { activeMs: 120_000 }), 'endedInFuture');
  } finally {
    await serverClockReset(page);
    console.log(out.join(' | '));
  }
  expect((await api(page, 'GET', '/api/game')).wallet.best).toBeGreaterThanOrEqual(50);
  const log = process.env.SAT_QA_LOG;
  expect(log, 'SAT_QA_LOG').toBeTruthy();
  await page.waitForTimeout(1000);
  const lines = readFileSync(log!, 'utf8').split('\n').filter((l) => l.includes('game.run.rejected') && l.includes(page.url() ? '' : ''));
  const reasons = new Set(lines.map((l) => { try { return JSON.parse(l).reason; } catch { return null; } }));
  console.log('logged reasons', [...reasons].join(','));
  for (const r of ['notActive', 'unknownQuestion', 'tooManyCoins', 'tooLong', 'tooManyQuestions', 'tooFarDistance', 'endedInFuture']) expect(reasons, r).toContain(r);
});
