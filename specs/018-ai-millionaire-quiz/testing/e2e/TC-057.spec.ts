import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, mcBubble, newHv, playUi, startRound, transactions } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-10.1] TC-057 Sai câu thứ 3: thua ngay, không có câu 4, lời MC, "Xem kết quả"; chỉ dòng cược', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 100);
  await playUi(page, 'www');
  await expect(btn(page, 'Xem kết quả')).toBeVisible();
  await expect(btn(page, 'Câu tiếp')).toHaveCount(0);
  await expect(page.getByText('Câu 4/20')).toHaveCount(0);
  await expect(mcBubble(page)).toHaveText('Rất tiếc, bạn dừng bước ở câu 3. Hẹn gặp lại!');
  await evidence(page, 'TC-057', 1);
  const quiz = (await transactions(page)).filter((t) => t.kind === 'quizBet' || t.kind === 'quizWin');
  expect(quiz.map((t) => [t.kind, t.amount])).toEqual([['quizBet', -100]]);
});
