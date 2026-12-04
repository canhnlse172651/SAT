import { expect, test } from '@playwright/test';
import { closeOpened, guide, hvPage, installButton } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-4.2] TC-023 the guide says "Sau khi cài, hãy mở SAT từ màn hình chính và đăng nhập lại một lần."', async ({ browser }) => {
  const { page } = await hvPage(browser, { device: 'iphone' });
  await page.goto('/hv');
  // 1. Mở hướng dẫn
  await installButton(page).click();
  await expect(
    guide(page).getByText('Sau khi cài, hãy mở SAT từ màn hình chính và đăng nhập lại một lần.', { exact: true }),
  ).toBeVisible();
});
