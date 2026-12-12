import { expect, test } from '@playwright/test';
import { S25, answerBtn, btn, closeOpened, evidence, key, newHv, samePerson, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-8.4] TC-052 Hai thẻ cùng câu 1: thẻ cũ bấm đáp án khác không đổi kết quả, cập nhật sang trạng thái hiện tại', async () => {
  const h = await newHv({ balance: 100 });
  await startRound(h.page, 10);
  const b = await samePerson(h.ctx, { sameContext: true });
  await b.page.goto(S25);
  await expect(b.page.getByText('Câu 1/20', { exact: true })).toBeVisible({ timeout: 20_000 });
  const c = (await key(h.page)).questions[0]!.correct;
  await h.page.bringToFront();
  await answerBtn(h.page, c).click();
  await expect(btn(h.page, 'Câu tiếp')).toBeVisible();
  await b.page.bringToFront();
  await answerBtn(b.page, (c + 1) % 4).click();
  await expect(btn(b.page, 'Câu tiếp')).toBeVisible({ timeout: 15_000 });
  await expect(answerBtn(b.page, c)).toHaveClass(/quiz-answer--right/);
  await expect(answerBtn(b.page, (c + 1) % 4)).not.toHaveClass(/quiz-answer--wrong/);
  await expect(b.page.getByText('Sai 0/2', { exact: true })).toBeVisible();
  const k = await key(h.page);
  expect(k.current).toBe(0);
  await evidence(b.page, 'TC-052', 1);
});
