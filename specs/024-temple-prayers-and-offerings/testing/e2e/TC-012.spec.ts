import { expect, test } from '@playwright/test';
import { PHONE, TEMPLE, closeOpened, evidence, judged, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

// V26-95: the "Chùa" card is card #17 — after "Sân bay", "Ga tàu", before "Nhà sinh hoạt cộng đồng", "Trang trại bò sữa".
test('[024:AC-2.4] TC-012 2D map: the "Chùa" card is #17 (after Sân bay, Ga tàu; before Nhà sinh hoạt cộng đồng, Trang trại bò sữa), with its description and picture, and opens S32', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE, noWebGL: true, deviceScaleFactor: 3 });
  // 1. Mở S26 bản 2D, đọc thứ tự các thẻ
  await openMap(page);
  const list = page.getByRole('list', { name: 'Công trình trên bản đồ' });
  await expect(page.locator('.village-grid__list')).toBeVisible();
  const cards = list.getByRole('button');
  const names = (await list.locator('.village-card__name').allInnerTexts()).map((t) => t.trim());
  console.log('cards', JSON.stringify(names.map((n, i) => `${i + 1}:${n}`)));
  const idx = names.indexOf('Chùa');
  const card = cards.nth(idx);
  await expect(card).toContainText('Lạy Phật, cầu nguyện và cúng dường ở ngôi chùa ngoại ô.');
  const pic = card.locator('svg').first();
  await expect(pic).toBeVisible();
  await card.scrollIntoViewIfNeeded();
  await evidence(page, 'TC-012', 1);
  const b = (await pic.boundingBox())!;
  await evidence(page, 'TC-012', 'picture', { x: b.x - 4, y: b.y - 4, width: b.width + 8, height: b.height + 8 });
  // QA run 2026-12-03-1105, screenshot TC-012-picture (DPR 3)
  judged('TC-012', {
    'paifang gate: 4 red pillars, a high middle roof, two side roofs': true,
    'two-tier roof of the main hall': true,
  });
  expect.soft(idx + 1, 'position of the "Chùa" card').toBe(17);
  expect.soft(names.slice(idx - 2, idx), 'cards right before "Chùa"').toEqual(['Sân bay', 'Ga tàu']);
  expect.soft(names.slice(idx + 1, idx + 3), 'cards right after "Chùa"').toEqual(['Nhà sinh hoạt cộng đồng', 'Trang trại bò sữa']);
  // 2. Chọn thẻ "Chùa"
  await card.click();
  await expect(page).toHaveURL(new RegExp(`${TEMPLE}$`));
  await expect(page.locator('[data-screen="S32"]')).toBeVisible();
  await evidence(page, 'TC-012', 2);
});
