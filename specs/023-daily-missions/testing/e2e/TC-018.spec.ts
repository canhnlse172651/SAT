import { expect, test } from '@playwright/test';
import { api, call, claim, clockToVn, closeOpened, newHv, pastMidnight, preset, reqId, resetClock, today } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.2] TC-018 a run answered before 00:00 and sent after counts for the new day, never for the old one', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  try {
    // 23:59:00 VN of today: the day's missions preset ("run-1" 0/1)
    await clockToVn(page, '23:59:00');
    const old = await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
    // 1. a simple run, 5 answers (≥ 1,5 s apart)
    const run = await api(page, 'POST', '/api/game/runs', { mode: 'simple', level: 1, sound: false });
    for (let i = 0; i < 5; i++) {
      await page.waitForTimeout(1600);
      await api(page, 'POST', `/api/game/runs/${run.runId}/answers`, { i, choice: 0, answerId: reqId() });
    }
    // 2. past 00:00 VN
    await pastMidnight(page, 5_000);
    // 3. the result reaches the system on the new day
    const r = await call(page, 'POST', `/api/game/runs/${run.runId}/result`, {
      submissionId: reqId(),
      endedAt: new Date().toISOString(),
      activeMs: 8_000,
      coins: 0,
      distance: null,
      endReason: 'simpleDone',
      answers: [],
    });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    // 4. GET: the new day
    const t = await today(page);
    console.log('old day', old.day, 'new day', JSON.stringify(t));
    expect(t.day > old.day).toBe(true);
    const hard = t.missions[2];
    if (hard.id === 'run-1') expect(hard).toMatchObject({ progress: 1, state: 'done' });
    else for (const m of t.missions) expect(m.progress).toBe(0);
    // the old day's "run-1" can never be claimed
    const c = await claim(page, 'hard', old.day);
    expect(c.status).toBe(409);
    expect(c.body.error.code).toBe('MISSION_DAY_OVER');
  } finally {
    await resetClock(page);
  }
});
