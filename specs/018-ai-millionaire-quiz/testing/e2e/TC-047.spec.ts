import { expect, test } from '@playwright/test';
import { answerUi, btn, closeOpened, evidence, newHv, quizState, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-7.5] TC-047 Sau khi chấm, câu tiếp chỉ đến khi bấm "Câu tiếp" (chờ 40 giây vẫn ở câu 1)', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await answerUi(page, true);
  await page.waitForTimeout(40_000);
  await expect(page.getByText('Câu 1/20', { exact: true })).toBeVisible();
  await expect(btn(page, 'Câu tiếp')).toBeVisible();
  expect((await quizState(page)).i).toBe(0);
  await expect(page.getByText('Câu 2/20')).toHaveCount(0);
  await evidence(page, 'TC-047', 1);
  await btn(page, 'Câu tiếp').click();
  await expect(page.getByText('Câu 2/20', { exact: true })).toBeVisible();
  const t = Number(await page.locator('.quiz-timer').innerText());
  expect(t).toBeGreaterThanOrEqual(29);
  await evidence(page, 'TC-047', 2);
});
