import { expect, test } from '@playwright/test';
import { answerUi, closeOpened, evidence, newHv, nextUi, quizState, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-14.5] TC-092 Tụt khung 5 giây ở câu 2: trường quay đứng yên, không báo lỗi, đồng hồ và trả lời bình thường', async () => {
  const { page } = await newHv({ balance: 100 });
  await page.clock.install();
  await startRound(page, 10);
  await expect.poll(async () => (await quizState(page)).scene, { timeout: 30_000 }).toBe('3d');
  await answerUi(page, true);
  await nextUi(page);
  for (let k = 0; k < 30; k++) {
    await page.clock.fastForward(200);
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(1500);
  const s = await quizState(page);
  console.log('after drop', JSON.stringify({ scene: s.scene, fps: s.fps, remainingMs: s.remainingMs }));
  expect(s.scene).toBe('still');
  await expect(page.getByText(/không hiển thị được trường quay|lỗi/i)).toHaveCount(0);
  const t1 = Number(await page.locator('.quiz-timer').innerText());
  await page.waitForTimeout(2100);
  const t2 = Number(await page.locator('.quiz-timer').innerText());
  expect(t2).toBeLessThan(t1);
  await answerUi(page, true);
  await expect(page.getByText('Chính xác!')).toBeVisible();
  await evidence(page, 'TC-092', 1);
});
