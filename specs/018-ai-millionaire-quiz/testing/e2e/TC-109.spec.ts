import { expect, test } from '@playwright/test';
import { answerBtn, btn, closeOpened, evidence, key, newHv, nextUi, serverClock, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-16.5] TC-109 Hộp "Trợ giúp" mở khi hết giờ: tự đóng, không trợ giúp nào được dùng, "Hết giờ!", "Sai 1/2"', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await serverClock(page, 26_000);
  await page.reload();
  await expect(page.getByText('Câu 1/20', { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect.poll(async () => Number(await page.locator('.quiz-timer').innerText()), { timeout: 5000 }).toBeLessThanOrEqual(4);
  await btn(page, 'Trợ giúp').click();
  const d = page.getByRole('dialog', { name: 'Trợ giúp' });
  await expect(d).toBeVisible();
  await expect(d).toHaveCount(0, { timeout: 10_000 });
  await expect(page.locator('.quiz-bar')).toContainText('Hết giờ!', { timeout: 10_000 });
  const c = (await key(page)).questions[0]!.correct;
  await expect(answerBtn(page, c)).toHaveClass(/quiz-answer--right/);
  await expect(page.getByText('Sai 1/2', { exact: true })).toBeVisible();
  await evidence(page, 'TC-109', 1);
  await nextUi(page);
  await btn(page, 'Trợ giúp').click();
  await expect(d.locator('button[data-lifeline="fifty"]')).toContainText('Còn');
  await expect(d.locator('button[data-lifeline="skip"]')).toContainText('Còn');
  await evidence(page, 'TC-109', 2);
});
