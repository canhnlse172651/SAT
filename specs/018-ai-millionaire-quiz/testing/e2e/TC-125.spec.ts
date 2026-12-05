import { expect, test } from '@playwright/test';
import { api, apiAnswer, apiBet, apiNext, apiSeq, closeOpened, key, newHv, serverClock } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-18.2] TC-125 "Trả lời đúng 5 câu…": chỉ câu được chấm đúng tính; sai, hết giờ, bỏ qua, gửi lại không tính', async () => {
  const { page } = await newHv({ balance: 100 });
  const set = await (await import('./helpers')).call(page, 'POST', '/api/dev/missions', { ids: ['topic@khach-san', 'temple', 'quiz-5'], boxSeen: true });
  console.log('preset quiz-5 →', set.status, JSON.stringify(set.body).slice(0, 200));
  expect(set.status).toBeLessThan(300);
  const r = await apiBet(page, 10);
  const id = r.body.roundId;
  await apiSeq(page, id, 0, 'rrw'); // 1, 2 right; 3 wrong
  await apiNext(page, id);
  await serverClock(page, 31_000); // 4 times out
  expect((await apiAnswer(page, id, 3, null)).body.question.graded.result).toBe('timeout');
  await apiNext(page, id);
  await apiSeq(page, id, 4, 's'); // 5 skipped
  await apiNext(page, id);
  const c6 = (await key(page)).questions[5]!.correct;
  expect((await apiAnswer(page, id, 5, c6)).body.question.graded.result).toBe('correct');
  await apiAnswer(page, id, 5, c6); // sent again
  const t = await api(page, 'GET', '/api/missions/today');
  const m = t.missions.find((x: any) => x.id === 'quiz-5');
  console.log('quiz-5', JSON.stringify(m));
  expect(m.progress).toBe(3);
});
