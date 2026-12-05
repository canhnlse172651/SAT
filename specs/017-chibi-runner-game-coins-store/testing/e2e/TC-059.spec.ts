import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, startRun } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-7.9] TC-059 hai câu trả lời gần như đồng thời → lượt bị từ chối tooFast', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  const w0 = (await api(page, 'GET', '/api/game')).wallet;
  const r = await startRun(page, { mode: 'simple', level: 1, sound: false });
  expect(r.status).toBe(201);
  const id = r.body.runId;
  await page.waitForTimeout(1700);
  const ans = (i: number) => call(page, 'POST', `/api/game/runs/${id}/answers`, { i, choice: 0, answerId: crypto.randomUUID() });
  // câu 2 ngay sau câu 1 (không đợi): gần như đồng thời, nhưng theo thứ tự
  const a0 = await ans(0);
  const a1 = await ans(1);
  for (const a of [a0, a1]) {
    expect(a.status).toBe(200);
    expect(JSON.stringify(a.body)).not.toContain('tooFast');
  }
  for (let i = 2; i < 10; i++) {
    await page.waitForTimeout(1650);
    const a = await ans(i);
    expect(a.status).toBe(200);
    expect(JSON.stringify(a.body)).not.toContain('tooFast');
  }
  const res = await call(page, 'POST', `/api/game/runs/${id}/result`, {
    submissionId: crypto.randomUUID(),
    endedAt: new Date().toISOString(),
    activeMs: 1000,
    coins: 0,
    distance: null,
    endReason: 'simpleDone',
    answers: [],
  });
  expect(res.status).toBe(422);
  expect(res.body.error.code).toBe('RUN_REJECTED');
  expect(res.body.error.details?.reason).toBe('tooFast');
  expect(res.body.error.message).toBe('Không ghi nhận được kết quả lượt chơi này.');
  expect((await api(page, 'GET', '/api/game')).wallet).toEqual(w0);
});
