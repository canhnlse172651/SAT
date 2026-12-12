import { expect, test } from '@playwright/test';
import { answerUi, closeOpened, evidence, newHv, nextUi, startRound } from './helpers';

test.afterEach(closeOpened);
test.describe.configure({ timeout: 240_000 });
test.use({ actionTimeout: 20_000 });

test('[018:AC-7.3] TC-045 Sai câu 1 rồi câu 2: "Sai 1/2" rồi "Sai 2/2"', async () => {
  const { page } = await newHv({ balance: 100 });
  await startRound(page, 10);
  await answerUi(page, false);
  await expect(page.getByText('Sai 1/2', { exact: true })).toBeVisible();
  await nextUi(page);
  await answerUi(page, false);
  await expect(page.getByText('Sai 2/2', { exact: true })).toBeVisible();
  await evidence(page, 'TC-045', 1);
});
