/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { MAP_2D_NOTE, PHONE, closeExtra, closeOpened, evidence, newHv, setBalance } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-11.3] TC-051 no WebGL: the 2D grid of 17 cards, everything acts at once', async ({ browser }) => {
  test.setTimeout(120000);
  const { page } = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await setBalance(page, 90);
  let sawPageLoading = false;
  page.on('framenavigated', () => undefined);
  await page.goto('/giai-tri');
  sawPageLoading = (await page.locator('.village-loading[data-loading="page"]').count()) > 0;
  const ok = page.getByRole('button', { name: 'Tôi đã hiểu' });
  await ok.waitFor({ timeout: 6000 }).then(() => ok.click()).catch(() => undefined);
  const later = page.getByRole('button', { name: 'Để sau' });
  await later.waitFor({ timeout: 2500 }).then(() => later.click()).catch(() => undefined);
  expect(sawPageLoading).toBe(false);
  await expect(page.getByText('Đang tải Giải trí…')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1, name: 'Giải trí' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Quay lại' })).toBeVisible();
  await expect(page.locator('.village-bar__balance')).toHaveText('90 xu');
  await expect(page.getByRole('button', { name: 'Lịch sử xu' })).toBeVisible();
  await expect(page.getByText(MAP_2D_NOTE)).toBeVisible();
  const ids = await page.locator('.village-card').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.item));
  expect(ids).toEqual(['runner', 'quiz', 'store', 'soon1', 'soon2', 'soon3', 'lucky', 'conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7', 'airport', 'station', 'temple']);
  for (const c of await page.locator('.village-card').all()) {
    await expect(c.locator('svg, img').first()).toBeAttached();
    await expect(c.locator('.village-card__name')).not.toBeEmpty();
    await expect(c.locator('.village-card__desc')).not.toBeEmpty();
  }
  await expect(page.getByRole('button', { name: 'Về nhân vật' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Chỉ đường', exact: true })).toHaveCount(0);
  await evidence(page, 'TC-051', 1);
  // 2. "Sắp ra mắt", "Cửa hàng", "AI là triệu phú" act at once
  await page.locator('.village-card[data-item="soon1"]').click();
  await expect(page.getByRole('status').filter({ hasText: 'Trò chơi này sắp ra mắt. Hãy quay lại sau.' })).toBeVisible({ timeout: 1000 });
  await page.locator('.village-card[data-item="store"]').click();
  await expect(page).toHaveURL(/\/tu-hoc\/cua-hang/, { timeout: 3000 });
  await page.getByRole('button', { name: 'Quay lại' }).first().click();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await page.locator('.village-card[data-item="quiz"]').click();
  await expect(page.getByText('Đang tải AI là triệu phú…')).toBeVisible({ timeout: 1000 });
  await expect(page).toHaveURL(/ai-la-trieu-phu$/, { timeout: 10_000 });
});
