import { expect, test } from '@playwright/test';
import { api, closeOpened, mission, newHv, preset, quizAnswer, quizBet, resetClock, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.8] TC-110 "quiz-1": 2 answers → 0/1; "Dừng chơi" (quit) → 1/1; a round lost after 61 min idle → 1/1', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser);
  await wallet(page, 100, 0);
  await preset(page, ['topic@nha-hang', 'temple', 'quiz-1']);
  const id = await quizBet(page, 10);
  await quizAnswer(page, id, true);
  await quizAnswer(page, id, true);
  expect(await mission(page, 'quiz-1')).toMatchObject({ progress: 0, state: 'doing' });
  await api(page, 'POST', `/api/game/quiz/rounds/${id}/quit`);
  expect(await mission(page, 'quiz-1')).toMatchObject({ progress: 1, target: 1, state: 'done' });
  // run 2: a new HV, a round left 61 min
  const b = await newHv(browser);
  try {
    await wallet(b.page, 100, 0);
    await preset(b.page, ['topic@nha-hang', 'temple', 'quiz-1']);
    await quizBet(b.page, 10);
    await api(b.page, 'POST', '/api/dev/clock', { advanceMs: 61 * 60_000 });
    const st = await api(b.page, 'GET', '/api/game/quiz/status');
    console.log('status', JSON.stringify(st));
    expect(await mission(b.page, 'quiz-1')).toMatchObject({ progress: 1, target: 1, state: 'done' });
  } finally {
    await resetClock(b.page);
  }
});
