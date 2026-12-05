import { expect, test } from '@playwright/test';
import { answerBtn, btn, closeOpened, evidence, key, newHv, nextUi, serverClock, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-8.3] TC-050 Lỗi mạng khi gửi câu trả lời: "Chưa gửi được…" + "Thử lại"; thử lại chấm đúng "B"; quá giờ thì hết giờ', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  let fail = true;
  await page.route('**/api/game/quiz/rounds/*/answers', (r) => (fail ? r.abort() : r.continue()));
  await answerBtn(page, 1).click();
  await expect(page.getByText('Chưa gửi được câu trả lời. Vui lòng thử lại.')).toBeVisible({ timeout: 15_000 });
  await expect(btn(page, 'Thử lại')).toBeVisible();
  await expect(page.getByText('Câu 1/20', { exact: true })).toBeVisible();
  for (let x = 0; x < 4; x++) await expect(answerBtn(page, x)).not.toHaveClass(/quiz-answer--(right|wrong)/);
  await evidence(page, 'TC-050', 1);
  fail = false;
  await btn(page, 'Thử lại').click();
  await expect(btn(page, 'Câu tiếp')).toBeVisible();
  const k = await key(page);
  await expect(answerBtn(page, 1)).toHaveAttribute('aria-pressed', 'true');
  await expect(answerBtn(page, 1)).toHaveClass(k.questions[0]!.correct === 1 ? /quiz-answer--right/ : /quiz-answer--wrong/);
  // step 3
  await nextUi(page);
  fail = true;
  await answerBtn(page, 1).click();
  await expect(page.getByText('Chưa gửi được câu trả lời. Vui lòng thử lại.')).toBeVisible({ timeout: 15_000 });
  await serverClock(page, 40_000);
  fail = false;
  await btn(page, 'Thử lại').click();
  await expect(page.locator('.quiz-bar')).toContainText('Hết giờ!', { timeout: 15_000 });
  await expect(answerBtn(page, k.questions[1]!.correct)).toHaveClass(/quiz-answer--right/);
  await evidence(page, 'TC-050', 2);
});
