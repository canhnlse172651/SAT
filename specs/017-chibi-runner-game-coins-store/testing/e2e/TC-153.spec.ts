import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { api, call, closeOpened, newHv, rid, serverCatchUp, serverClockReset, startRun, wallet } from './helpers';

test.afterAll(closeOpened);

// SAT_QA_LOG = the hermetic server's stdout (pino JSON lines).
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
    // 3D runs (each its own) — server clock moved on so 10 s of play is plausible
    const runs = [];
    for (let k = 0; k < 7; k++) runs.push((await startRun(page, { mode: '3d', level: 1 })).body);
    await serverCatchUp(page, 20_000);
    // 2. kết quả đã cộng, gửi lại với submissionId khác
    expect((await call(page, 'POST', `/api/game/runs/${runs[0].runId}/result`, body(runs[0]))).status).toBe(200);
    await reject(page, '2 again', `/api/game/runs/${runs[0].runId}/result`, body(runs[0]), 'notActive');
    // 3. câu đúng cho câu không được đưa ra
    await reject(page, '3 unknown q', `/api/game/runs/${runs[1].runId}/result`, body(runs[1], { activeMs: 19_000, answers: [{ i: 999, choice: 0 }] }), 'unknownQuestion');
    // 4. > 2 xu mỗi giây
    await reject(page, '4 coins', `/api/game/runs/${runs[2].runId}/result`, body(runs[2], { coins: 25 }), 'tooManyCoins');
    // 5. activeMs 3600001
    await reject(page, '5 tooLong', `/api/game/runs/${runs[3].runId}/result`, body(runs[3], { activeMs: 3_600_001 }), 'tooLong');
    // 6. 145 answers
    await reject(page, '6 145 answers', `/api/game/runs/${runs[4].runId}/result`, body(runs[4], { activeMs: 19_000, answers: Array.from({ length: 145 }, (_, i) => ({ i, choice: 0 })) }), 'tooManyQuestions');
    // 9. distance quá lớn
    await reject(page, '9 distance', `/api/game/runs/${runs[5].runId}/result`, body(runs[5], { distance: 5000 }), 'tooFarDistance');
    // 10. activeMs > thời gian từ lúc bắt đầu
    await reject(page, '10 future', `/api/game/runs/${runs[6].runId}/result`, body(runs[6], { activeMs: 60_000 }), 'endedInFuture');
    // 7. lượt đơn giản, hai câu trả lời cách < 1,5 giây
    const s7 = (await startRun(page, { mode: 'simple', level: 1, sound: false })).body;
    await page.waitForTimeout(1650);
    await api(page, 'POST', `/api/game/runs/${s7.runId}/answers`, { i: 0, choice: 0, answerId: rid() });
    await api(page, 'POST', `/api/game/runs/${s7.runId}/answers`, { i: 1, choice: 0, answerId: rid() });
    await reject(page, '7 tooFast', `/api/game/runs/${s7.runId}/result`, { ...body(s7, { coins: 0, distance: null, endReason: 'simpleDone' }), activeMs: 1000 }, 'tooFast');
    // 8. kết quả đơn giản có answers / coins
    const s8 = (await startRun(page, { mode: 'simple', level: 1, sound: false })).body;
    await serverCatchUp(page, 12_000);
    await reject(page, '8 modeMismatch', `/api/game/runs/${s8.runId}/result`, body(s8, { distance: null, endReason: 'simpleDone', coins: 5, answers: [{ i: 0, choice: 0 }] }), 'modeMismatch');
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
  for (const r of ['notActive', 'unknownQuestion', 'tooManyCoins', 'tooLong', 'tooManyQuestions', 'tooFarDistance', 'endedInFuture', 'tooFast', 'modeMismatch']) expect(reasons, r).toContain(r);
});
