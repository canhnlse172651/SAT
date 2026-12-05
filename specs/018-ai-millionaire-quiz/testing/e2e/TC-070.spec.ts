import { expect, test } from '@playwright/test';
import { btn, closeOpened, evidence, newHv, playUi, quizState, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-11.4] TC-070 Tải lại khi câu 4 đã chấm: mở câu 4 đã chấm kèm "Câu tiếp"', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await playUi(page, 'rrrr');
  await page.reload();
  await expect(page.getByText('Câu 4/20', { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(btn(page, 'Câu tiếp')).toBeVisible();
  const s = await quizState(page);
  expect(s.panel).toBe('question');
  expect(s.i).toBe(3);
  await evidence(page, 'TC-070', 1);
});
