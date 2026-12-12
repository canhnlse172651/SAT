import { expect, test } from '@playwright/test';
import { answerBtn, btn, closeOpened, evidence, lifeline, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-9.4] TC-056 Lỗi mạng khi dùng "50:50": thông báo, đủ 4 đáp án, "50:50" vẫn "Còn"; thử lại thành công', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  let fail = true;
  await page.route('**/api/game/quiz/rounds/*/fifty', (r) => (fail ? r.abort() : r.continue()));
  await lifeline(page, 'fifty');
  await expect(page.getByText('Chưa dùng được 50:50. Vui lòng thử lại.')).toBeVisible({ timeout: 15_000 });
  for (let x = 0; x < 4; x++) await expect(answerBtn(page, x)).toBeVisible();
  await btn(page, 'Trợ giúp').click();
  await expect(page.getByRole('dialog', { name: 'Trợ giúp' }).locator('button[data-lifeline="fifty"]')).toContainText('Còn');
  await evidence(page, 'TC-056', 1);
  fail = false;
  await page.getByRole('dialog', { name: 'Trợ giúp' }).locator('button[data-lifeline="fifty"]').click();
  await expect.poll(async () => {
    let n = 0;
    for (let x = 0; x < 4; x++) if (await answerBtn(page, x).isVisible()) n++;
    return n;
  }).toBe(2);
  await expect(page.getByText('Chưa dùng được 50:50. Vui lòng thử lại.')).toHaveCount(0);
  await evidence(page, 'TC-056', 2);
});
