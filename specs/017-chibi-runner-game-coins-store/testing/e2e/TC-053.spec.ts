import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, serverCatchUp, serverClockReset, startRun } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.6] TC-053 lượt đã nộp / lượt không do hệ thống bắt đầu: không cộng', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  try {
    const r = await startRun(page, { mode: '3d', level: 1 });
    await serverCatchUp(page, 12_000);
    const body = (coins: number) => ({
      submissionId: crypto.randomUUID(),
      endedAt: new Date(Date.parse(r.body.startedAt) + 10_000).toISOString(),
      activeMs: 10_000,
      coins,
      distance: 60,
      endReason: 'ended',
      answers: [],
    });
    const first = await call(page, 'POST', `/api/game/runs/${r.body.runId}/result`, body(10));
    expect(first.status).toBe(200);
    const w1 = (await api(page, 'GET', '/api/game')).wallet;
    const again = await call(page, 'POST', `/api/game/runs/${r.body.runId}/result`, body(20));
    expect(again.status, JSON.stringify(again.body)).toBe(422);
    expect(again.body.error.code).toBe('RUN_REJECTED');
    expect(again.body.error.details?.reason).toBe('notActive');
    expect(again.body.error.message).toBe('Không ghi nhận được kết quả lượt chơi này.');
    expect((await api(page, 'GET', '/api/game')).wallet).toEqual(w1);
    const hex = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const ghost = await call(page, 'POST', `/api/game/runs/${hex}/result`, body(10));
    expect(ghost.status).toBe(404);
    expect(ghost.body.error.code).toBe('NOT_FOUND');
  } finally {
    await serverClockReset(page);
  }
});
