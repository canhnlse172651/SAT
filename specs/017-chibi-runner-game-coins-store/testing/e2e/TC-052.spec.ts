/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test, type Page } from '@playwright/test';
import { api, call, closeOpened, newHv, serverCatchUp, serverClockReset, startRun } from './helpers';

test.afterAll(closeOpened);

async function submit(page: Page, body: Record<string, unknown>) {
  const r = await startRun(page, { mode: '3d', level: 1 });
  expect(r.status).toBe(201);
  const activeMs = Number(body['activeMs'] ?? 10_000);
  await serverCatchUp(page, activeMs + 2000);
  return call(page, 'POST', `/api/game/runs/${r.body.runId}/result`, {
    submissionId: crypto.randomUUID(),
    endedAt: new Date(Date.parse(r.body.startedAt) + activeMs).toISOString(),
    activeMs: 10_000,
    coins: 0,
    distance: 50,
    endReason: 'ended',
    answers: [],
    ...body,
  });
}

test('[017:AC-7.5] TC-052 kết quả không thể xảy ra bị từ chối, ví không đổi', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  try {
    const w0 = (await api(page, 'GET', '/api/game')).wallet;
    const cases: [Record<string, unknown>, string][] = [
      [{ activeMs: 30_000, answers: [{ i: 144, choice: 0 }] }, 'unknownQuestion'],
      [{ activeMs: 60_000, answers: [{ i: 0, choice: 0 }, { i: 0, choice: 1 }] }, 'duplicateAnswer'],
      [{ coins: 21 }, 'tooManyCoins'],
    ];
    for (const [body, reason] of cases) {
      const res = await submit(page, body);
      expect(res.status, JSON.stringify(res.body)).toBe(422);
      expect(res.body.error.code).toBe('RUN_REJECTED');
      expect(res.body.error.details?.reason).toBe(reason);
      expect((await api(page, 'GET', '/api/game')).wallet).toEqual(w0);
    }
    const ok = await submit(page, { coins: 20 });
    expect(ok.status, JSON.stringify(ok.body)).toBe(200);
    expect(ok.body.credited).toBe(20);
  } finally {
    await serverClockReset(page);
  }
});
