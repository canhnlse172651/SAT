import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-1.5] TC-005 unknown topic / situation links show A05', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  for (const [i, p] of ['/giai-tri/giao-tiep/vu-tru', '/giai-tri/giao-tiep/khach-san/4', '/giai-tri/giao-tiep/vu-tru/1'].entries()) {
    await page.goto(p);
    await expect(page.getByText('Không tìm thấy nội dung bạn yêu cầu.'), p).toBeVisible();
    await expect(page.locator('[data-screen="S31"], [data-screen="S29"], [data-screen="S30"]'), p).toHaveCount(0);
    await evidence(page, 'TC-005', i + 1);
  }
});
