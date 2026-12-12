import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-4.1] TC-210 API: "mode" bị từ chối, chỉ lượt 3D, không còn "…/answers"', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  // 1 – 2. có "mode" → 400, không lượt nào được bắt đầu
  for (const mode of ['simple', '3d']) {
    const r = await call(page, 'POST', '/api/game/runs', { mode, level: 1, sound: false });
    expect(r.status, mode).toBe(400);
    expect(r.body.error.code).toBe('VALIDATION_ERROR');
  }
  expect(((await api(page, 'GET', '/api/game/transactions')).items as unknown[]).length).toBe(0);
  // 3. không "mode" → 201, 144 câu của lượt 3D
  const r3 = await call(page, 'POST', '/api/game/runs', { level: 1, sound: false });
  expect(r3.status).toBe(201);
  expect(r3.body).not.toHaveProperty('mode');
  expect(r3.body.questions.length).toBe(144);
  for (const q of r3.body.questions) {
    expect(q).toHaveProperty('word');
    expect(q).toHaveProperty('options');
  }
  // 4. "…/answers" → 404
  const r4 = await call(page, 'POST', `/api/game/runs/${r3.body.runId}/answers`, { i: 0, choice: 0, answerId: crypto.randomUUID() });
  expect(r4.status).toBe(404);
});
