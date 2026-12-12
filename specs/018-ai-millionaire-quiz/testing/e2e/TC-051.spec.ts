import { expect, test } from '@playwright/test';
import { apiAnswer, apiBet, apiQuit, closeOpened, key, newHv } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-8.4] TC-051 Gửi lại câu đã chấm, câu chưa đưa ra, sau khi dừng chơi: không đổi kết quả, trả view hiện tại', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10);
  const id = r.body.roundId;
  const k = await key(page);
  const c = k.questions[0]!.correct;
  const a1 = await apiAnswer(page, id, 0, c);
  expect(a1.body.question.graded.result).toBe('correct');
  const snap = (v: any) => JSON.stringify({ i: v.i, wrong: v.wrong, right: v.right, status: v.status, g: v.question.graded });
  const a2 = await apiAnswer(page, id, 0, (c + 1) % 4);
  expect(a2.status).toBeLessThan(300);
  expect(snap(a2.body)).toBe(snap(a1.body));
  const a3 = await apiAnswer(page, id, 4, 0);
  expect(a3.status).toBeLessThan(300);
  expect(snap(a3.body)).toBe(snap(a1.body));
  const q = await apiQuit(page, id);
  expect(q.body.status).toBe('lost');
  const a4 = await apiAnswer(page, id, 1, k.questions[1]!.correct);
  console.log('after quit →', a4.status);
  expect(a4.status).toBeLessThan(300);
  expect(a4.body.status).toBe('lost');
  expect(a4.body.i).toBe(q.body.i);
  expect(a4.body.right).toBe(1);
});
