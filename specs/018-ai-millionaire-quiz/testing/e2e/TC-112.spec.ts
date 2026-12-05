import { expect, test } from '@playwright/test';
import { answerUi, btn, closeOpened, evidence, lifeline, newHv, nextUi, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-17.2] [018:AC-7.5] TC-112 Bỏ qua câu 2: vẫn "Sai 1/2", có "Câu tiếp"; sau đó "Câu 3/20"', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await answerUi(page, false);
  await nextUi(page);
  await lifeline(page, 'skip');
  await expect(page.getByText('Sai 1/2', { exact: true })).toBeVisible();
  await expect(btn(page, 'Câu tiếp')).toBeVisible();
  await evidence(page, 'TC-112', 1);
  await btn(page, 'Câu tiếp').click();
  await expect(page.getByText('Câu 3/20', { exact: true })).toBeVisible();
  await evidence(page, 'TC-112', 2);
});
