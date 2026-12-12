import { expect, test } from '@playwright/test';
import { activeMsFor, api, call, claim, clockToVn, closeOpened, newHv, pastMidnight, preset, reqId, resetClock, today } from './helpers';

test.afterEach(closeOpened);

// V26-96: a 3D run (5 answered gates need ≥ 116 s of running): started at 23:57:30 VN, its 5 answers all before 00:00,
// the result reaches the system after 00:00.
test('[023:AC-3.2] TC-018 a run answered before 00:00 and sent after counts for the new day, never for the old one', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  try {
    await clockToVn(page, '23:57:30');
    const old = await preset(page, ['topic@nha-hang', 'temple', 'run-1']);
    // 1. a 3D run, 5 answers (the run ends at 23:59:27 VN)
    const run = await api(page, 'POST', '/api/game/runs', { level: 1, sound: false }, 201);
    const activeMs = activeMsFor(5);
    // 2. past 00:00 VN
    await pastMidnight(page, 5_000);
    // 3. the result reaches the system on the new day
    const q = run.questions as { correct: number }[];
    const r = await call(page, 'POST', `/api/game/runs/${run.runId}/result`, {
      submissionId: reqId(),
      endedAt: new Date(Date.parse(run.startedAt) + activeMs).toISOString(),
      activeMs,
      coins: 0,
      distance: 50,
      endReason: 'ended',
      answers: Array.from({ length: 5 }, (_, i) => ({ i, choice: q[i]!.correct })),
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
