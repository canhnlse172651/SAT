import { expect, test } from '@playwright/test';
import { answerUi, btn, closeOpened, evidence, newHv, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-16.4] TC-108 Câu đã trả lời: cả hai trợ giúp không chọn được, có dòng giải thích', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await answerUi(page, true);
  await btn(page, 'Trợ giúp').click();
  const d = page.getByRole('dialog', { name: 'Trợ giúp' });
  await expect(d.getByText('Chỉ dùng được trợ giúp khi câu đang hỏi chưa được trả lời.')).toBeVisible();
  await expect(d.locator('button[data-lifeline="fifty"]')).toBeDisabled();
  await expect(d.locator('button[data-lifeline="skip"]')).toBeDisabled();
  await evidence(page, 'TC-108', 1);
});
