import { expect, test } from '@playwright/test';
import { api, call, closeOpened, newHv, rid } from './helpers';

test.afterAll(closeOpened);

function keys(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => keys(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) (out.add(k), keys(x, out));
  return out;
}

test('[017:AC-12.8] TC-112 lượt đơn giản: phản hồi bắt đầu không có đáp án; chấm ở máy chủ', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  const start = await call(page, 'POST', '/api/game/runs', { mode: 'simple', level: 1, sound: true });
  expect(start.status).toBe(201);
  const k = keys(start.body);
  console.log('keys', [...k].join(','));
  for (const bad of ['correct', 'word', 'correctIndex']) expect(k.has(bad), bad).toBe(false);
  for (const q of start.body.questions) {
    expect(q.prompt).toBeTruthy();
    expect(q.options).toHaveLength(3);
    for (const o of q.options) expect(typeof o).toBe('string');
  }
  await page.waitForTimeout(1650);
  const a = await api(page, 'POST', `/api/game/runs/${start.body.runId}/answers`, { i: 0, choice: 0, answerId: rid() });
  console.log('answer', JSON.stringify(a));
  expect(typeof a.correct).toBe('boolean');
  expect(typeof a.correctIndex).toBe('number');
  expect(a.word?.hanzi).toBeTruthy();
  const r = await api(page, 'POST', `/api/game/runs/${start.body.runId}/result`, {
    submissionId: rid(),
    endedAt: new Date().toISOString(),
    activeMs: 1600,
    coins: 0,
    distance: null,
    endReason: 'simpleDone',
    answers: [],
  });
  console.log('result', JSON.stringify(r));
  expect(r.credited).toBe(a.correct ? 5 : 0);
});
