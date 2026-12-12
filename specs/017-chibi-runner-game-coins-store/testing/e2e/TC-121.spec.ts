import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gv, LOBBY, NOT_FOUND_TEXT, S22 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-13.4] TC-121 GV mở S22 / S27 → A05', async ({ browser }) => {
  const { page } = await gv(browser);
  let n = 0;
  for (const p of [S22, LOBBY]) {
    await page.goto(p);
    await expect(page.getByText(NOT_FOUND_TEXT)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('button', { name: 'Vào chơi' })).toHaveCount(0);
    await evidence(page, 'TC-121', ++n);
  }
});
