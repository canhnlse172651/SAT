import { expect, test } from '@playwright/test';
import { LETTERS, answerBtn, apiQuit, btn, closeOpened, evidence, key, mcBubble, newHv, nextUi, quizState, startRound, voc30Words } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

const vocab = voc30Words();

test('[018:AC-7.2] TC-044 Chọn đáp án (phím 2, chuột, phím c): chốt, đồng hồ dừng, tô màu, dòng từ, lời MC', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  // precondition: "2" (B) must be wrong for question 1 by the dev key — otherwise a new round
  for (let t = 0; t < 6 && (await key(page)).questions[0]!.correct === 1; t++) {
    await apiQuit(page, (await key(page)).roundId);
    await page.reload();
    await startRound(page, 10);
  }
  let k = await key(page);
  expect(k.questions[0]!.correct).not.toBe(1);
  await page.keyboard.press('2');
  await expect(btn(page, 'Câu tiếp')).toBeVisible();
  const c1 = k.questions[0]!.correct;
  await expect(answerBtn(page, 1)).toHaveClass(/quiz-answer--wrong/);
  await expect(answerBtn(page, c1)).toHaveClass(/quiz-answer--right/);
  const timer = await page.locator('.quiz-timer').innerText();
  // try another answer: nothing changes
  const other = [0, 2, 3].find((x) => x !== c1)!;
  await answerBtn(page, other).click({ force: true }).catch(() => undefined);
  await page.keyboard.press(String(other + 1));
  await page.waitForTimeout(2500);
  await expect(answerBtn(page, 1)).toHaveClass(/quiz-answer--wrong/);
  await expect(answerBtn(page, other)).not.toHaveClass(/quiz-answer--wrong|quiz-answer--right/);
  expect(await page.locator('.quiz-timer').innerText()).toBe(timer);
  const w = vocab.find((x) => x.hanzi === k.questions[0]!.hanzi)!;
  await expect(page.locator('.quiz-bar')).toHaveText(`${w.hanzi} · ${w.pinyin} · ${w.meaning}`);
  await expect(mcBubble(page)).toHaveText(`Rất tiếc! Đáp án đúng là ${LETTERS[c1]}.`);
  await evidence(page, 'TC-044', 1);
  // question 2 by mouse, the right one
  await nextUi(page);
  k = await key(page);
  await answerBtn(page, k.questions[1]!.correct).click();
  await expect(answerBtn(page, k.questions[1]!.correct)).toHaveClass(/quiz-answer--right/);
  await expect(mcBubble(page)).toHaveText('Chính xác!');
  // question 3 with key "c"
  await nextUi(page);
  await page.keyboard.press('c');
  await expect(btn(page, 'Câu tiếp').or(btn(page, 'Xem kết quả'))).toBeVisible();
  const c3 = k.questions[2]!.correct;
  if (c3 === 2) await expect(mcBubble(page)).toHaveText('Chính xác!');
  else {
    await expect(answerBtn(page, 2)).toHaveClass(/quiz-answer--wrong/);
    await expect(mcBubble(page)).toHaveText(`Rất tiếc! Đáp án đúng là ${LETTERS[c3]}.`);
  }
  expect((await quizState(page)).i).toBe(2);
  await evidence(page, 'TC-044', 2);
});
