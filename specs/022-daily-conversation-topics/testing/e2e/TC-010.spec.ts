import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, openMap, seedHv } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-2.4] TC-010 2D cards: 9 topic items in §7 order before "Chùa", descriptions, labels; a card opens S31 at once', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP, noWebGL: true });
  await openMap(page);
  const cards = page.locator('.village-card');
  await expect(cards.first()).toBeVisible({ timeout: 30_000 });
  const ids = await cards.evaluateAll((els) => els.map((e) => e.getAttribute('data-item')));
  expect(ids).toEqual(['runner', 'quiz', 'store', 'soon1', 'soon2', 'soon3', 'lucky', 'conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7', 'airport', 'station', 'temple']);
  expect(ids).not.toContain('community');
  expect(ids).not.toContain('farm');
  const air = page.locator('.village-card[data-item="airport"]');
  const sta = page.locator('.village-card[data-item="station"]');
  await expect(air.locator('.village-card__name')).toHaveText('Sân bay');
  await expect(air.locator('.village-card__desc')).toHaveText('Chủ đề Sân bay: làm thủ tục bay, đổi tiền, mua thẻ SIM và qua cửa xuất cảnh.');
  await expect(air.locator('.village-label__count')).toHaveText(/^Hôm nay \d\/4$/);
  await expect(sta.locator('.village-card__name')).toHaveText('Ga tàu');
  await expect(sta.locator('.village-card__desc')).toHaveText('Chủ đề Ga tàu: mua vé tàu, hỏi khi tàu bị trễ và lên tàu tìm chỗ.');
  await expect(sta.locator('.village-label__count')).toHaveText(/^Hôm nay \d\/3$/);
  for (const id of ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7']) {
    const c = page.locator(`.village-card[data-item="${id}"]`);
    await expect(c.locator('.village-card__name'), id).not.toBeEmpty();
    await expect(c.locator('.village-card__desc'), id).not.toBeEmpty();
    await expect(c.locator('.village-label__count'), id).toHaveText(/^Hôm nay \d\/[35]$/);
  }
  await evidence(page, 'TC-010', 1);
  // 2. "Sân bay" card → S31 at once
  let t0 = Date.now();
  await air.click();
  await expect(page).toHaveURL(new RegExp(`${TOPIC('san-bay')}$`), { timeout: 5000 });
  await expect(page.getByRole('heading', { level: 1, name: 'Sân bay · 机场 jīchǎng' })).toBeVisible();
  expect(Date.now() - t0).toBeLessThan(4000);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  t0 = Date.now();
  await page.locator('.village-card[data-item="station"]').click();
  await expect(page).toHaveURL(new RegExp(`${TOPIC('ga-tau-san-bay')}$`), { timeout: 5000 });
  await expect(page.getByRole('heading', { level: 1, name: 'Ga tàu · 火车站 huǒchēzhàn' })).toBeVisible();
  expect(Date.now() - t0).toBeLessThan(4000);
  await evidence(page, 'TC-010', 2);
});
