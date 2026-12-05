import { expect, test } from '@playwright/test';
import { NOT_FOUND_TEXT, S25, closeOpened, evidence, gv } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-1.5] TC-006 GV mở trực tiếp S25 → A05, không số dư / lượt / câu hỏi', async () => {
  const { page } = await gv();
  await page.goto(S25);
  await expect(page.getByText(NOT_FOUND_TEXT)).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-quiz-state]')).toHaveCount(0);
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/Số dư|xu|Câu \d+\/20|Thể lệ|Đặt cược/);
  await evidence(page, 'TC-006', 1);
});
