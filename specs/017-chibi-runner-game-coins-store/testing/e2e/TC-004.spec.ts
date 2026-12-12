import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gv, NOT_FOUND_TEXT, S22, S23, S24 } from './helpers';

test.afterAll(closeOpened);

test('[017:AC-1.4] TC-004 GV mở đường dẫn trò chơi / Cửa hàng → A05', async ({ browser }) => {
  const { page } = await gv(browser);
  let n = 0;
  for (const path of [S22, S23, S24]) {
    await page.goto(path);
    await expect(page.getByText(NOT_FOUND_TEXT)).toBeVisible();
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/\d+ xu|Kỷ lục|Cửa hàng|Vào chơi|Mạng/);
    await evidence(page, 'TC-004', ++n);
  }
});
