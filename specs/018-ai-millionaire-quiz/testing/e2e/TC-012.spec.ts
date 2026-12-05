import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, mcBubble, newHv, openS25, quizState, stepChip } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });

test('[018:AC-2.3] TC-012 "Tiếp" ở "Bước 8/8" mở "Đặt cược", MC hỏi số xu cược', async () => {
  const { page } = await newHv({ balance: 100 });
  await openS25(page);
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 1/8', { timeout: 20_000 });
  for (let i = 1; i <= 7; i++) await btn(page, 'Tiếp').click();
  await expect(stepChip(page)).toHaveText('Thể lệ · Bước 8/8');
  await btn(page, 'Tiếp').click();
  await expect(page.getByRole('heading', { name: 'Đặt cược' })).toBeVisible();
  expect((await quizState(page)).panel).toBe('bet');
  await expect(mcBubble(page)).toHaveText('Bạn muốn cược bao nhiêu xu?');
  await evidence(page, 'TC-012', 1);
});
