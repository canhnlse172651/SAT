import { test, expect } from '@playwright/test';
import { devSession, evidence, GV_VIEW } from './helpers';

test.use({ viewport: GV_VIEW });

test('[001:AC-20.4] TC-076 GV mở màn hình tự học S13–S20: A05', async ({ page }) => {
  await devSession(page, { role: 'GV' });
  let n = 0;
  for (const path of ['/tu-hoc', '/tu-hoc/tu-vung', '/tu-hoc/thi-thu']) {
    await page.goto(path);
    await expect(page.getByText('Không tìm thấy nội dung bạn yêu cầu.')).toBeVisible();
    await expect(page).toHaveURL(/\/khong-tim-thay/);
    await expect(page.getByRole('main')).not.toContainText('Từ vựng');
    await evidence(page, 'TC-076', ++n);
  }
});
