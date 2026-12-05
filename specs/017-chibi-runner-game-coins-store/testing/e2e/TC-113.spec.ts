import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, rid } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-12.8] TC-113 kết quả đơn giản khai 10 câu đúng, 50 xu → 422 modeMismatch, ví không đổi', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  const run = await api(page, 'POST', '/api/game/runs', { mode: 'simple', level: 1, sound: false });
  const t0 = Date.now();
  for (let i = 0; i < 3; i++) {
    await page.waitForTimeout(1650);
    await api(page, 'POST', `/api/game/runs/${run.runId}/answers`, { i, choice: 0, answerId: rid() });
  }
  const before = await api(page, 'GET', '/api/game');
  const r = await call(page, 'POST', `/api/game/runs/${run.runId}/result`, {
    submissionId: rid(),
    endedAt: new Date().toISOString(),
    activeMs: Date.now() - t0 - 300,
    coins: 50,
    distance: null,
    endReason: 'simpleDone',
    // the contract has no "correct" flag (strict {i, choice}): 10 answers with a choice each = "khai là đúng"
    answers: Array.from({ length: 10 }, (_, i) => ({ i, choice: 0 })),
  });
  console.log(r.status, JSON.stringify(r.body));
  expect(r.status).toBe(422);
  expect(r.body.error.details?.reason).toBe('modeMismatch');
  expect(await api(page, 'GET', '/api/game')).toEqual(before);
  expect(((await api(page, 'GET', '/api/game/transactions')).items ?? []).length).toBe(0);
});
