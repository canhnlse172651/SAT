import { expect, test } from '@playwright/test';
import { DESKTOP, TEMPLE, closeOpened, evidence, gv } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-1.4] TC-004 the GV opening S32 sees A05', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await gv(browser, { viewport: DESKTOP });
  const calls: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/temple')) calls.push(r.url());
  });
  // 1. Mở /giai-tri/chua
  await page.goto(TEMPLE);
  await expect(page.getByText('Không tìm thấy nội dung bạn yêu cầu.')).toBeVisible();
  await expect(page.locator('[data-screen="S32"]')).toHaveCount(0);
  await expect(page.getByText(/Số dư/)).toHaveCount(0);
  await expect(page.getByText('Lời cầu nguyện của tôi')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /Chùa/ })).toHaveCount(0);
  expect(calls).toEqual([]);
  await evidence(page, 'TC-004', 1);
});
