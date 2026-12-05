import { expect, test } from '@playwright/test';
import { answerUi, closeOpened, evidence, mcBubble, newHv, quizState, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-14.3] TC-089 Không WebGL: phần trên 2D tĩnh có bong bóng MC và lời báo; chơi đầy đủ', async () => {
  const { page } = await newHv({ balance: 100, noWebGL: true });
  await startRound(page, 10);
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 20_000 }).toBe('2d');
  await expect(page.getByText('Thiết bị của bạn không hiển thị được trường quay 3D. Bạn vẫn chơi được đầy đủ.')).toBeVisible();
  await expect(mcBubble(page)).toHaveText('Xin chào! Chúng ta bắt đầu với câu hỏi số 1.');
  const t1 = Number(await page.locator('.quiz-timer').innerText());
  await page.waitForTimeout(2100);
  expect(Number(await page.locator('.quiz-timer').innerText())).toBeLessThan(t1);
  await answerUi(page, true);
  await expect(mcBubble(page)).toHaveText('Chính xác!');
  await evidence(page, 'TC-089', 1);
});
