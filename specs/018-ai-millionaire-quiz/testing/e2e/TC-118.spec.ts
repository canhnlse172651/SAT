import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, lifeline, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-17.6] TC-118 Lỗi mạng khi "Bỏ qua câu hỏi": thông báo, câu vẫn đang hỏi, đồng hồ chạy, vẫn "Còn"; thử lại thành công', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  let fail = true;
  await page.route('**/api/game/quiz/rounds/*/skip', (r) => (fail ? r.abort() : r.continue()));
  await lifeline(page, 'skip');
  await expect(page.getByText('Chưa bỏ qua được câu hỏi. Vui lòng thử lại.')).toBeVisible({ timeout: 15_000 });
  await expect(btn(page, 'Câu tiếp')).toHaveCount(0);
  const t1 = Number(await page.locator('.quiz-timer').innerText());
  await page.waitForTimeout(2100);
  expect(Number(await page.locator('.quiz-timer').innerText())).toBeLessThan(t1);
  await btn(page, 'Trợ giúp').click();
  const d = page.getByRole('dialog', { name: 'Trợ giúp' });
  await expect(d.locator('button[data-lifeline="skip"]')).toContainText('Còn');
  await evidence(page, 'TC-118', 1);
  fail = false;
  await d.locator('button[data-lifeline="skip"]').click();
  await expect(page.locator('.quiz-bar')).toContainText('Bỏ qua', { timeout: 15_000 });
  await expect(btn(page, 'Câu tiếp')).toBeVisible();
  await evidence(page, 'TC-118', 2);
});
