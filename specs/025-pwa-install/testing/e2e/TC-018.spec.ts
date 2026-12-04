import { expect, test } from '@playwright/test';
import { appInstalled, closeOpened, evidence, gvPage, installButton, offerInstall, promptCalls } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-3.2] TC-018 GV accepts the install dialog, browser reports installed: button hidden + "Đã cài ứng dụng SAT. …"', async ({ browser }) => {
  const { page } = await gvPage(browser);
  await page.goto('/gv');
  await expect(page).toHaveTitle(/Dashboard/);
  await offerInstall(page, 'accepted');
  // 1. Chọn "Cài ứng dụng"
  await installButton(page).click();
  await expect.poll(async () => (await promptCalls(page)).length).toBe(1);
  // 2. Phát appinstalled
  await appInstalled(page);
  await expect(installButton(page)).toHaveCount(0);
  await expect(
    page.getByText('Đã cài ứng dụng SAT. Bạn có thể mở SAT từ màn hình chính hoặc danh sách ứng dụng.', { exact: true }),
  ).toBeVisible();
  await evidence(page, 'TC-018', 1);
});
