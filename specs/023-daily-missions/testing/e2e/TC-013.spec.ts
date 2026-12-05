import { expect, test } from '@playwright/test';
import { closeOpened, mission, newHv, preset, quizAnswer, quizBet, wallet } from './helpers';

test.afterEach(closeOpened);

test('[023:AC-3.1] [023:AC-3.8] TC-013 "quiz-1": 3 right answers of an open round → 0/1; the round lost on the 3rd wrong → 1/1 done', async ({ browser }) => {
  const { page } = await newHv(browser);
  await wallet(page, 100, 0);
  await preset(page, ['topic@nha-hang', 'temple', 'quiz-1']);
  const id = await quizBet(page, 10);
  for (let k = 0; k < 3; k++) await quizAnswer(page, id, true);
  expect(await mission(page, 'quiz-1')).toMatchObject({ progress: 0, state: 'doing' });
  let v: { status: string; endReason: string | null } = { status: 'active', endReason: null };
  for (let k = 0; k < 3; k++) v = await quizAnswer(page, id, false);
  expect(v.status).not.toBe('active');
  expect(v.endReason).toBe('thirdWrong');
  expect(await mission(page, 'quiz-1')).toMatchObject({ progress: 1, target: 1, state: 'done' });
});
