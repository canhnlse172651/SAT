import { expect, test } from '@playwright/test';
import { closeOpened, evidence, gvPage, installButton, offerInstall, promptCalls } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-3.4] TC-020 browser refuses to open its install dialog: button hidden + "Trình duyệt chưa cho phép cài SAT lúc này. …"', async ({ browser }) => {
  const { page } = await gvPage(browser);
  await page.goto('/gv');
  await expect(page).toHaveTitle(/Dashboard/);
  await offerInstall(page, 'throw');
  // 1. Chọn "Cài ứng dụng"
  await installButton(page).click();
  await expect.poll(async () => (await promptCalls(page)).length).toBe(1);
  await expect(installButton(page)).toHaveCount(0);
  await expect(
    page.getByText('Trình duyệt chưa cho phép cài SAT lúc này. Bạn có thể thử lại sau.', { exact: true }),
  ).toBeVisible();
  await evidence(page, 'TC-020', 1);
});
