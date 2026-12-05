import { expect, test } from '@playwright/test';
import { api, apiAnswer, apiBet, call, closeOpened, key, newHv } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-8.1] TC-048 Máy chủ chấm: view không có đáp án; trường "correct" giả bị từ chối / bỏ qua; gửi lại không đổi', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10);
  expect(r.status).toBe(201);
  const id = r.body.roundId;
  const view = (await api(page, 'GET', '/api/game/quiz')).round;
  expect(JSON.stringify(view.question)).not.toMatch(/"correct"|"correctIndex"/);
  const c = (await key(page)).questions[0]!.correct;
  const wrong = (c + 1) % 4;
  const forged = await call(page, 'POST', `/api/game/quiz/rounds/${id}/answers`, { i: 0, choice: wrong, correct: true });
  console.log('forged →', forged.status, forged.body?.error?.code ?? forged.body?.question?.graded?.result);
  if (forged.status === 400) {
    // refused: nothing graded; the device's real answer (same choice) is then graded by the system
    expect((await api(page, 'GET', '/api/game/quiz')).round.question.graded).toBeNull();
    const plain = await apiAnswer(page, id, 0, wrong);
    expect(plain.body.question.graded.result).toBe('wrong');
  } else {
    expect(forged.status).toBeLessThan(300);
    expect(forged.body.question.graded.result).toBe('wrong');
  }
  const again = await apiAnswer(page, id, 0, c);
  expect(again.status).toBeLessThan(300);
  expect(again.body.question.graded.result).toBe('wrong');
  expect(again.body.question.graded.choice).toBe(wrong);
  expect(again.body.wrong).toBe(1);
  expect(again.body.right).toBe(0);
});
