import { expect, test } from '@playwright/test';
import { LOBBY, MAP, answerUi, btn, closeOpened, evidence, newHv, openMap, openQuizFromList, placeBet, quitUi, quizItem, quizState, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-1.6] TC-008 Nhãn "Đang chơi dở" trên S26, dòng ở sảnh chờ, "Vào chơi" mở đúng câu, hết lượt thì mất nhãn', async () => {
  const { page } = await newHv({ balance: 100 });
  await openMap(page);
  await expect(page.locator('.village-label[data-item="quiz"]').first()).not.toContainText('Đang chơi dở');
  await openQuizFromList(page);
  await expect(page).toHaveURL(new RegExp(`${LOBBY}$`), { timeout: 20_000 });
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  for (let k = 0; k < 8; k++) await btn(page, 'Tiếp').click();
  await placeBet(page, 10);
  await answerUi(page, true);
  // 2. back to the lobby, then "Quay lại bản đồ"
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`${LOBBY}$`));
  await page.getByRole('button', { name: 'Quay lại bản đồ' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  await expect(page.locator('.village-label[data-item="quiz"]').first()).toContainText('Đang chơi dở', { timeout: 20_000 });
  expect(await quizItem(page).getAttribute('aria-label')).toContain('Đang chơi dở');
  await evidence(page, 'TC-008', 1);
  // 3. the lobby line, "Vào chơi" → the current question
  await openQuizFromList(page);
  await expect(page.getByText('Bạn có một lượt đang chơi dở.')).toBeVisible({ timeout: 20_000 });
  await evidence(page, 'TC-008', 2);
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page.getByText('Câu 1/20')).toBeVisible({ timeout: 20_000 });
  await expect(btn(page, 'Câu tiếp')).toBeVisible();
  expect((await quizState(page)).panel).toBe('question');
  // 4. lose with "Dừng chơi", "Về Trò chơi"
  await btn(page, 'Câu tiếp').click();
  await expect(page.getByText('Câu 2/20')).toBeVisible();
  await quitUi(page);
  await btn(page, 'Về Trò chơi').click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`), { timeout: 20_000 });
  await expect(page.locator('[data-village]')).toBeAttached({ timeout: 30_000 });
  await page.waitForTimeout(1500);
  await expect(page.locator('.village-label[data-item="quiz"]').first()).not.toContainText('Đang chơi dở');
  expect(await quizItem(page).getAttribute('aria-label')).not.toContain('Đang chơi dở');
  await evidence(page, 'TC-008', 3);
});
