import { expect, test } from '@playwright/test';
import { api, apiBet, apiSeq, closeOpened, newHv, serverClock } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-11.3] TC-068 Câu 3 đã chấm chờ "Câu tiếp": 20 phút sau vẫn câu 3, không tự đưa câu 4, lượt còn diễn ra', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10);
  await apiSeq(page, r.body.roundId, 0, 'rrr');
  await serverClock(page, 20 * 60_000);
  const v = (await api(page, 'GET', '/api/game/quiz?open=1')).round;
  expect(v.status).toBe('active');
  expect(v.i).toBe(2);
  expect(v.question.graded?.result).toBe('correct');
});
