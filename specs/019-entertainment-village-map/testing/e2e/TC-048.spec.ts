/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { PHONE, QUIZ, api, closeExtra, closeOpened, newHv, quizRound, setBalance, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-10.4] TC-048 an open round at question 3: "Vào chơi" resumes it', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 200);
  const r = await quizRound(page);
  const id = r.roundId;
  for (let i = 0; i < 2; i++) {
    await api(page, 'POST', `/api/game/quiz/rounds/${id}/next`, { sound: false });
    await api(page, 'POST', `/api/game/quiz/rounds/${id}/ready`, { i, audio: false });
    await api(page, 'POST', `/api/game/quiz/rounds/${id}/answers`, { i, choice: 0 });
  }
  await api(page, 'POST', `/api/game/quiz/rounds/${id}/next`, { sound: false });
  await api(page, 'POST', `/api/game/quiz/rounds/${id}/ready`, { i: 2, audio: false });
  const lobby = await api(page, 'GET', '/api/game/quiz');
  expect(lobby.round.i).toBe(2);
  await page.goto(QUIZ);
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page).toHaveURL(/tro-choi\/ai-la-trieu-phu/);
  await expect(page.getByText(/Câu 3/).first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Tiếp' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Đặt cược' })).toHaveCount(0);
  await expect(page.getByText(/\b([12]?\d)\s*(giây|s)\b|0:\d\d|\b\d{1,2}\b/).first()).toBeVisible();
});
