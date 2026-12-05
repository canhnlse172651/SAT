import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, serverClockReset, startRun } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.6] TC-054 activeMs > 60 phút → tooLong; đúng 60 phút không bị tooLong', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  try {
    const w0 = (await api(page, 'GET', '/api/game')).wallet;
    const a = await startRun(page, { mode: '3d', level: 1 });
    const b = await startRun(page, { mode: '3d', level: 1 });
    await api(page, 'POST', '/api/dev/clock', { advanceMs: 3_660_000 });
    const body = (start: string, activeMs: number) => ({
      submissionId: crypto.randomUUID(),
      endedAt: new Date(Date.parse(start) + activeMs).toISOString(),
      activeMs,
      coins: 0,
      distance: 100,
      endReason: 'ended',
      answers: [],
    });
    const ra = await call(page, 'POST', `/api/game/runs/${a.body.runId}/result`, body(a.body.startedAt, 3_600_001));
    expect(ra.status).toBe(422);
    expect(ra.body.error.details?.reason).toBe('tooLong');
    expect((await api(page, 'GET', '/api/game')).wallet).toEqual(w0);
    const rb = await call(page, 'POST', `/api/game/runs/${b.body.runId}/result`, body(b.body.startedAt, 3_600_000));
    console.log(rb.status, JSON.stringify(rb.body).slice(0, 200));
    expect(rb.body?.error?.details?.reason).not.toBe('tooLong');
  } finally {
    await serverClockReset(page);
  }
});
