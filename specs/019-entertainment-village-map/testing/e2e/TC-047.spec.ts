import { expect, test } from '@playwright/test';
import { PHONE, QUIZ, closeOpened, newHv, quizRound, setBalance, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-10.3] TC-047 an open round: "Bạn có một lượt đang chơi dở."', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 100);
  await quizRound(page);
  await page.goto(QUIZ);
  await expect(page.getByText('Bạn có một lượt đang chơi dở.')).toBeVisible();
});
