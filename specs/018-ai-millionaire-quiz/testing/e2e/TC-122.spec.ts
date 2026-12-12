import { expect, test } from '@playwright/test';
import { apiAnswer, apiBet, apiSkip, closeOpened, key, newHv } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-8.4] TC-122 Gửi đáp án đúng cho câu 1 đã bỏ qua: không đổi, vẫn "Bỏ qua", số câu đúng không tăng', async () => {
  const { page } = await newHv({ balance: 100 });
  const r = await apiBet(page, 10);
  const id = r.body.roundId;
  const skipped = (await apiSkip(page, id, 0)).body;
  const a = await apiAnswer(page, id, 0, (await key(page)).questions[0]!.correct);
  expect(a.status).toBeLessThan(300);
  expect(a.body.question.graded.result).toBe('skipped');
  expect(a.body.right).toBe(0);
  expect(JSON.stringify(a.body.question)).toBe(JSON.stringify(skipped.question));
});
