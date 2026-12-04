import { expect, test } from '@playwright/test';
import { closeOpened, evidence, guide, hvPage, installButton } from './helpers';

test.afterEach(closeOpened);

test('[025:AC-4.1] TC-021 iPhone: "Cài ứng dụng" opens "Cài SAT lên màn hình chính" with 3 numbered steps, the share icon and "Đã hiểu"', async ({ browser }) => {
  const { page } = await hvPage(browser, { device: 'iphone' });
  await page.goto('/hv');
  await expect(page).toHaveTitle(/Lớp của tôi/);
  // 1. Mở S01, chọn "Cài ứng dụng"
  await installButton(page).click();
  const dlg = guide(page);
  await expect(dlg).toBeVisible();
  await expect(dlg.getByRole('heading', { name: 'Cài SAT lên màn hình chính' })).toBeVisible();
  const steps = dlg.locator('ol > li');
  await expect(steps).toHaveCount(3);
  // numbered: an ordered list shown with its numbers
  expect(await dlg.locator('ol').evaluate((el) => getComputedStyle(el).listStyleType)).not.toBe('none');
  await expect(steps.nth(0)).toContainText('Chạm nút “Chia sẻ”');
  await expect(steps.nth(0)).toContainText('hình vuông có mũi tên hướng lên');
  await expect(steps.nth(0)).toContainText('thanh công cụ của trình duyệt');
  await expect(steps.nth(0).getByRole('img', { name: 'Biểu tượng Chia sẻ' })).toBeVisible();
  await expect(steps.nth(1)).toHaveText('Chọn “Thêm vào MH chính”.');
  await expect(steps.nth(2)).toHaveText('Chạm “Thêm”.');
  await expect(dlg.getByRole('button', { name: 'Đã hiểu' })).toBeVisible();
  await evidence(page, 'TC-021', 1);
});
