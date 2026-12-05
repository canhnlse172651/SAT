import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, serverClockReset, startRun } from './helpers';

test.afterAll(closeOpened);

const H25 = 90_000_000;

test('[017:AC-7.11] TC-065 kết quả tới trong 25 giờ được nhận; sau 25 giờ 1 phút → tooLate', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  try {
    const a = await startRun(page, { mode: '3d', level: 1 });
    const b = await startRun(page, { mode: '3d', level: 1 });
    const body = (start: string) => ({
      submissionId: crypto.randomUUID(),
      endedAt: new Date(Date.parse(start) + 30_000).toISOString(),
      activeMs: 30_000, coins: 20, distance: 200, endReason: 'ended', answers: [],
    });
    // giờ máy chủ = startedAt của A + 25 giờ (trừ ~1 giây đi đường của yêu cầu)
    const now0 = Date.parse((await startRun(page, { mode: 'simple', level: 1, sound: false })).body.startedAt);
    await api(page, 'POST', '/api/dev/clock', { advanceMs: Date.parse(a.body.startedAt) + H25 - now0 - 1000 });
    const ra = await call(page, 'POST', `/api/game/runs/${a.body.runId}/result`, body(a.body.startedAt));
    expect(ra.status, JSON.stringify(ra.body)).toBe(200);
    expect(ra.body.credited).toBe(20);
    const w1 = (await api(page, 'GET', '/api/game')).wallet;
    // B: 25 giờ + 1 phút sau lúc bắt đầu
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 61_000 + (Date.parse(b.body.startedAt) - Date.parse(a.body.startedAt)) });
    const rb = await call(page, 'POST', `/api/game/runs/${b.body.runId}/result`, body(b.body.startedAt));
    expect(rb.status).toBe(422);
    expect(rb.body.error.code).toBe('RUN_REJECTED');
    expect(rb.body.error.details?.reason).toBe('tooLate');
    expect((await api(page, 'GET', '/api/game')).wallet).toEqual(w1);
  } finally {
    await serverClockReset(page);
  }
});
