import { expect, test } from '@playwright/test';
import { closeOpened, evidence, newHv, openTemple } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-8.5] TC-055 no prayer yet: "Bạn chưa gửi lời cầu nguyện nào."', async ({ browser }) => {
  test.setTimeout(60_000);
  const { page } = await newHv(browser);
  await openTemple(page);
  // 1. "Lời cầu nguyện của tôi"
  await page.getByRole('button', { name: 'Lời cầu nguyện của tôi' }).click();
  const box = page.getByRole('dialog', { name: 'Lời cầu nguyện của tôi' });
  await expect(box.getByText('Bạn chưa gửi lời cầu nguyện nào.', { exact: true })).toBeVisible();
  await expect(box.locator('.temple-mine__item')).toHaveCount(0);
  await expect(box.getByRole('button', { name: 'Xem thêm' })).toHaveCount(0);
  await page.waitForTimeout(400);
  await evidence(page, 'TC-055', 1);
});
