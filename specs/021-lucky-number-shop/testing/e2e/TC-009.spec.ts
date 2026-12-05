import { expect, test } from '@playwright/test';
import { PHONE, closeOpened, evidence, label, newHv, openMap, seedHv, waitLoaded } from './helpers';

test.afterEach(closeOpened);

const DESC = 'Chọn số may mắn bằng tiếng Trung, quay số lúc 20:00 mỗi ngày.';

test('[021:AC-2.3] TC-009 the list item / 2D card "Cửa hàng số may mắn" is the 7th, with its description, and opens S28 at once', async ({ browser }) => {
  test.setTimeout(180_000);
  const { page } = await seedHv(browser, 2, { viewport: PHONE });
  // 1. S26 3D: the equivalent list
  await openMap(page);
  const ids = await page.locator('ul[aria-label="Công trình trên bản đồ"] .village-label').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.item));
  console.log('list', ids.join(','));
  expect(ids.slice(0, 7)).toEqual(['runner', 'quiz', 'store', 'soon1', 'soon2', 'soon3', 'lucky']);
  expect(ids[7]).toBe('conv1');
  expect(ids.indexOf('community')).toBeGreaterThan(6);
  expect(ids.indexOf('farm')).toBeGreaterThan(6);
  await expect(label(page, 'lucky')).toHaveAccessibleName(`Cửa hàng số may mắn. ${DESC}`);
  // 2. choose it (keyboard)
  await label(page, 'lucky').focus();
  const t0 = Date.now();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/so-may-man$/, { timeout: 3000 });
  console.log('list → S28', Date.now() - t0, 'ms');
  await waitLoaded(page);
  // 3. 2D: the cards
  const d2 = await newHv(browser, { viewport: PHONE, noWebGL: true });
  await openMap(d2.page, 'none');
  await expect(d2.page.locator('.village-card').first()).toBeVisible({ timeout: 30_000 });
  const cards = await d2.page.locator('.village-card').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.item));
  console.log('cards', cards.join(','));
  expect(cards.indexOf('lucky')).toBe(6);
  expect(cards[7]).toBe('conv1');
  for (const civic of ['community', 'farm']) if (cards.includes(civic)) expect(cards.indexOf(civic)).toBeGreaterThan(6);
  const card = d2.page.locator('.village-card[data-item="lucky"]');
  await expect(card.locator('.village-card__name')).toHaveText('Cửa hàng số may mắn');
  await expect(card.locator('.village-card__desc')).toHaveText(DESC);
  await evidence(d2.page, 'TC-009', '2d');
  await card.click();
  await expect(d2.page).toHaveURL(/so-may-man$/, { timeout: 3000 });
  await waitLoaded(d2.page);
});
