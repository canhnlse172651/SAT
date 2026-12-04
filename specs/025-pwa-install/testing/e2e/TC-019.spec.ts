import { expect, test } from '@playwright/test';
import { closeOpened, evidence, hvPage, installButton, offerInstall, promptCalls, toastRegion } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-3.3] TC-019 HV cancels the install dialog: no notice, same screen, button hidden until the browser offers again', async ({ browser }) => {
  const { page } = await hvPage(browser);
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  await offerInstall(page, 'dismissed');
  const url = page.url();
  // 1. Chọn "Cài ứng dụng" (hủy)
  await installButton(page).click();
  await expect.poll(async () => (await promptCalls(page)).length).toBe(1);
  await page.waitForTimeout(1500);
  await expect(toastRegion(page).getByRole('status')).toHaveCount(0);
  await expect(toastRegion(page).getByRole('alert')).toHaveCount(0);
  await expect(toastRegion(page)).toHaveText('');
  expect(page.url()).toBe(url);
  await expect(installButton(page)).toHaveCount(0);
  await evidence(page, 'TC-019', 1);
  // 2. Phát lại lời mời
  await offerInstall(page, 'dismissed');
  await expect(installButton(page)).toBeVisible();
  await evidence(page, 'TC-019', 2);
});
