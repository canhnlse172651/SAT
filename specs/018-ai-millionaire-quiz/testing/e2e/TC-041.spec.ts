import { expect, test } from '@playwright/test';
import { LETTERS, answerUi, btn, closeOpened, evidence, key, lifeline, mcBubble, newHv, nextUi, openS25, placeBet, quizState, stepChip } from './helpers';

// spec §7 "Lời thoại MC": on the rules panel, the step's title
const RULES = [['Chào mừng'], ['Đặt cược'], ['Câu hỏi'], ['Thời gian'], ['Khi nào thua'], ['Khi nào thắng'], ['Trợ giúp'], ['Rời trò chơi']];

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-6.3] TC-041 Lời MC theo từng sự kiện, đúng nguyên văn §7', async () => {
  const { page } = await newHv({ balance: 100 });
  const mc = mcBubble(page);
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  for (let i = 0; i < 8; i++) {
    await expect(mc).toHaveText(RULES[i]![0]);
    await btn(page, 'Tiếp').click();
  }
  await expect(mc).toHaveText('Bạn muốn cược bao nhiêu xu?');
  await placeBet(page, 10);
  await expect(mc).toHaveText('Xin chào! Chúng ta bắt đầu với câu hỏi số 1.');
  await answerUi(page, true);
  await expect(mc).toHaveText('Chính xác!');
  await nextUi(page);
  await expect(mc).toHaveText('Câu hỏi số 2. Mời bạn chọn đáp án.');
  let k = await key(page);
  await answerUi(page, false);
  await expect(mc).toHaveText(`Rất tiếc! Đáp án đúng là ${LETTERS[k.questions[1]!.correct]}.`);
  await nextUi(page);
  await expect(mc).toHaveText('Câu hỏi số 3. Mời bạn chọn đáp án.');
  await lifeline(page, 'fifty');
  await expect(mc).toHaveText('Tôi đã bỏ đi hai đáp án sai. Chúc bạn may mắn!');
  // let question 3 time out (real time)
  k = await key(page);
  await expect(mc).toHaveText(`Hết giờ! Đáp án đúng là ${LETTERS[k.questions[2]!.correct]}.`, { timeout: 45_000 });
  await evidence(page, 'TC-041', 1);
  await nextUi(page);
  await expect(mc).toHaveText('Câu hỏi số 4. Mời bạn chọn đáp án.');
  await lifeline(page, 'skip');
  await expect(mc).toHaveText(`Chúng ta bỏ qua câu này. Đáp án đúng là ${LETTERS[k.questions[3]!.correct]}.`);
  // the line stays until the next event
  await page.waitForTimeout(3000);
  await expect(mc).toHaveText(`Chúng ta bỏ qua câu này. Đáp án đúng là ${LETTERS[k.questions[3]!.correct]}.`);
  expect((await quizState(page)).wrong).toBe(2);
  await evidence(page, 'TC-041', 2);
});
