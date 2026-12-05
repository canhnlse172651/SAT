import { expect, test } from '@playwright/test';
import { PHONE, RUNNER, api, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-9.5] TC-043 an empty Kho tự học: "Vào chơi" off with its line', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await api(page, 'POST', '/api/dev/game/vocabulary', { words: [], replace: true });
  await page.goto(RUNNER);
  await expect(page.getByText('Kho tự học chưa có đủ từ vựng để chơi. Hãy quay lại sau.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeDisabled();
});
