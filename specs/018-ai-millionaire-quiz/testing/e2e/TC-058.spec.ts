import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, mcBubble, newHv, nextUi, playUi, quizState, serverClock, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 300_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-10.1] TC-058 Câu 20 hết giờ là câu sai thứ 3 → thua ngay', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await playUi(page, 'ww' + 'r'.repeat(17));
  await nextUi(page);
  await expect(page.getByText('Câu 20/20', { exact: true })).toBeVisible();
  await serverClock(page, 31_000);
  await expect(page.locator('.quiz-bar')).toContainText('Hết giờ!', { timeout: 45_000 });
  await expect(btn(page, 'Xem kết quả')).toBeVisible();
  const s = await quizState(page);
  expect(s.status).toBe('lost');
  await expect(mcBubble(page)).toHaveText('Rất tiếc, bạn dừng bước ở câu 20. Hẹn gặp lại!');
  await evidence(page, 'TC-058', 1);
});
