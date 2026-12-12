import { expect, test } from '@playwright/test';
import { closeOpened, guide, hvPage, installButton } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-4.3] TC-024 the guide says "Nếu bạn đang mở SAT trong Zalo, Facebook hoặc Messenger, hãy mở bằng Safari trước."', async ({ browser }) => {
  const { page } = await hvPage(browser, { device: 'iphone' });
  await page.goto('/hv');
  // 1. Mở hướng dẫn
  await installButton(page).click();
  await expect(
    guide(page).getByText('Nếu bạn đang mở SAT trong Zalo, Facebook hoặc Messenger, hãy mở bằng Safari trước.', {
      exact: true,
    }),
  ).toBeVisible();
});
