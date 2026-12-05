import { expect, test } from '@playwright/test';
import { LETTERS, answerBtn, answerUi, api, apiFifty, closeOpened, evidence, key, lifeline, newHv, nextUi, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-9.3] TC-055 "50:50" lần 2, ở câu đã chấm, hay phím của đáp án bị ẩn: không tác dụng', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await lifeline(page, 'fifty');
  const view0 = (await api(page, 'GET', '/api/game/quiz')).round;
  const hidden: number[] = view0.question.hidden;
  expect(hidden).toHaveLength(2);
  // step 3: the key of a hidden answer
  await page.keyboard.press(String(hidden[0]! + 1));
  await page.keyboard.press(LETTERS[hidden[1]!]!.toLowerCase());
  await page.waitForTimeout(1500);
  const still = (await api(page, 'GET', '/api/game/quiz')).round;
  expect(still.question.graded).toBeNull();
  await expect(page.getByRole('button', { name: 'Câu tiếp' })).toHaveCount(0);
  await evidence(page, 'TC-055', 1);
  // answer question 1, go to question 2
  await answerUi(page, true);
  await nextUi(page);
  const id = view0.roundId;
  const before2 = (await api(page, 'GET', '/api/game/quiz')).round;
  const f2 = await apiFifty(page, id, 1);
  expect(f2.status, JSON.stringify(f2.body)).toBeLessThan(500);
  const after2 = (await api(page, 'GET', '/api/game/quiz')).round;
  expect(after2.question.hidden).toEqual([]);
  expect(after2.question.options).toEqual(before2.question.options);
  const f1 = await apiFifty(page, id, 0);
  expect(f1.status).toBeLessThan(500);
  const after1 = (await api(page, 'GET', '/api/game/quiz')).round;
  expect({ i: after1.i, right: after1.right, wrong: after1.wrong, hidden: after1.question.hidden }).toEqual({ i: 1, right: 1, wrong: 0, hidden: [] });
  for (let x = 0; x < 4; x++) await expect(answerBtn(page, x)).toBeVisible();
  console.log('fifty again →', f2.status, f1.status, (await key(page)).current);
});
