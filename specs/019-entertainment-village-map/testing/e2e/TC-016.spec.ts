import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, label, newHv, openMap, quizQuit, quizRound, setBalance, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-4.4] TC-016 "Đang chơi dở" next to "AI là triệu phú" while a round is open', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 500);
  await quizRound(page);
  await openMap(page);
  await expect(label(page, 'quiz').locator('.village-label__chip')).toHaveText('Đang chơi dở');
  await evidence(page, 'TC-016', 1);
  // 2. the round is stopped (S25 "Dừng") — through its API — and S26 opened again
  await quizQuit(page);
  await openMap(page);
  await expect(label(page, 'quiz')).toBeVisible();
  await expect(label(page, 'quiz').locator('.village-label__chip')).toHaveCount(0);
  await expect(page.getByText('Đang chơi dở')).toHaveCount(0);
});
