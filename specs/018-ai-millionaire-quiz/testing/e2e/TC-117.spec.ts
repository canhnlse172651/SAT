import { expect, test } from '@playwright/test';
import { api, apiBet, apiNext, apiSkip, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-17.5] TC-117 5 lần "Bỏ qua câu hỏi" song song: câu 1 bỏ qua đúng một lần; câu 2 không bỏ qua được nữa', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10);
  const id = r.body.roundId;
  const res = await Promise.all(Array.from({ length: 5 }, () => apiSkip(page, id, 0)));
  console.log('statuses', res.map((x) => x.status).join(','));
  for (const x of res) expect(x.status).toBeLessThan(500);
  const v = (await api(page, 'GET', '/api/game/quiz')).round;
  expect({ g: v.question.graded?.result, skipUsed: v.skipUsed, wrong: v.wrong, right: v.right }).toEqual({ g: 'skipped', skipUsed: true, wrong: 0, right: 0 });
  await apiNext(page, id);
  const s2 = (await apiSkip(page, id, 1)).body;
  expect(s2.question.graded).toBeNull();
  expect(s2.i).toBe(1);
});
