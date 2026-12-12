import { expect, test } from '@playwright/test';
import { PHONE, QUIZ, closeOpened, newHv } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-10.1] TC-045 the quiz lobby settings: only "Âm thanh"', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await page.goto(QUIZ);
  const set = page.getByRole('group', { name: 'Cài đặt' });
  await expect(set.getByRole('switch', { name: 'Âm thanh' })).toBeVisible();
  await expect(set.locator('input, select, button, [role=switch], [role=radio]')).toHaveCount(1);
  await expect(page.getByLabel('Cấp HSK')).toHaveCount(0);
  await expect(page.getByLabel(/xu cược/)).toHaveCount(0);
  await expect(page.getByText(/Thể lệ/)).toHaveCount(0);
});
