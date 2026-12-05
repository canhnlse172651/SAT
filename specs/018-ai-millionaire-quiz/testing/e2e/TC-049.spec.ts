import { expect, test } from '@playwright/test';
import { apiAnswer, apiBet, apiNext, closeOpened, key, newHv, serverClock } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-8.2] TC-049 Câu trả lời đến ở 31,8 s vẫn được chấm; ở 32,1 s là hết giờ', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10);
  const id = r.body.roundId;
  const k = await key(page);
  await serverClock(page, 31_800);
  const a1 = await apiAnswer(page, id, 0, k.questions[0]!.correct);
  expect(a1.body.question.graded.result).toBe('correct');
  await apiNext(page, id);
  await serverClock(page, 32_100);
  const a2 = await apiAnswer(page, id, 1, k.questions[1]!.correct);
  expect(a2.body.question.graded.result).toBe('timeout');
  expect(a2.body.wrong).toBe(1);
});
