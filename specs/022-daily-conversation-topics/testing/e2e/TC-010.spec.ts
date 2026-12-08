import { expect, test } from '@playwright/test';
import { DESKTOP, MAP, TOPIC, closeOpened, evidence, openMap3d, seedHv } from './helpers';

test.afterEach(closeOpened);

// V26-96: no 2D cards any more — the equivalent list is the keyboard / screen-reader list of S26 (the floating names).
test('[022:AC-2.4] TC-010 equivalent list: 9 topic items in §7 order before "Chùa", descriptions, labels; an item opens S31 at once; no 2D card', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  const list = page.locator('ul:has(> li > .village-label)');
  const items = list.locator('.village-label');
  const ids = await items.evaluateAll((els) => els.map((e) => e.getAttribute('data-item')));
  const topics = ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7', 'airport', 'station'];
  const at = ids.indexOf('conv1');
  console.log('[TC-010] list', JSON.stringify(ids), 'label', await list.getAttribute('aria-label'));
  expect(ids.slice(0, 7), '#1 – #7 of 019 / 021 first').toEqual(['runner', 'quiz', 'store', 'soon1', 'soon2', 'soon3', 'lucky']);
  expect(ids.slice(at, at + 9), '9 topic items in §7 order').toEqual(topics);
  expect(at).toBe(7);
  expect(ids[at + 9], '"Chùa" right after the topic items').toBe('temple');
  const name = async (id: string) => (await page.locator(`.village-label[data-item="${id}"]`).getAttribute('aria-label')) ?? '';
  const air = await name('airport');
  const sta = await name('station');
  console.log('[TC-010] airport', air, '| station', sta);
  expect(air).toContain('Sân bay');
  expect(air).toContain('Chủ đề Sân bay: làm thủ tục bay, đổi tiền, mua thẻ SIM và qua cửa xuất cảnh.');
  expect(air).toMatch(/Hôm nay \d\/4/);
  expect(sta).toContain('Ga tàu');
  expect(sta).toContain('Chủ đề Ga tàu: mua vé tàu, hỏi khi tàu bị trễ và lên tàu tìm chỗ.');
  expect(sta).toMatch(/Hôm nay \d\/3/);
  for (const id of topics.slice(0, 7)) expect(await name(id), id).toMatch(/Hôm nay \d\/[35]/);
  // 3. no 2D card
  expect(await page.locator('.village-card').count(), 'no 2D card').toBe(0);
  await evidence(page, 'TC-010', 1);
  // 2. "Sân bay" item (keyboard) → S31 at once; then "Ga tàu"
  const airItem = page.locator('.village-label[data-item="airport"]');
  await airItem.focus();
  let t0 = Date.now();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TOPIC('san-bay')}$`), { timeout: 5000 });
  await expect(page.getByRole('heading', { level: 1, name: 'Sân bay · 机场 jīchǎng' })).toBeVisible();
  expect(Date.now() - t0).toBeLessThan(4000);
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect(page).toHaveURL(new RegExp(`${MAP}$`));
  const staItem = page.locator('.village-label[data-item="station"]');
  await staItem.focus();
  t0 = Date.now();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${TOPIC('ga-tau-san-bay')}$`), { timeout: 5000 });
  await expect(page.getByRole('heading', { level: 1, name: 'Ga tàu · 火车站 huǒchēzhàn' })).toBeVisible();
  expect(Date.now() - t0).toBeLessThan(4000);
  await evidence(page, 'TC-010', 2);
});
