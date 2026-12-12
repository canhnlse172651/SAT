import { expect, test } from '@playwright/test';
import { PHONE, QUIZ, closeOpened, newHv, setBalance, voc30 } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-10.2] TC-046 no open round: "Vào chơi" → S25 "Thể lệ" 1/8', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await voc30(page);
  await setBalance(page, 100);
  await page.goto(QUIZ);
  await page.getByRole('button', { name: 'Vào chơi' }).click();
  await expect(page).toHaveURL(/tro-choi\/ai-la-trieu-phu/);
  await expect(page.getByText(/Thể lệ/).first()).toBeVisible();
  await expect(page.getByText(/1\s*\/\s*8/).first()).toBeVisible();
});
