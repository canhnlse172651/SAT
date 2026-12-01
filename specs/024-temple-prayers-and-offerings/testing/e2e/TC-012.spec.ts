import { expect, test } from '@playwright/test';
import { PHONE, TEMPLE, closeOpened, evidence, judged, newHv, openMap } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-2.4] TC-012 2D map: the "Chùa" card is last, with its description and picture, and opens S32', async ({ browser }) => {
  test.setTimeout(90_000);
  const { page } = await newHv(browser, { viewport: PHONE, noWebGL: true, deviceScaleFactor: 3 });
  // 1. Mở S26 bản 2D
  await openMap(page);
  const list = page.getByRole('list', { name: 'Công trình trên bản đồ' });
  await expect(page.locator('.village-grid__list')).toBeVisible();
  const cards = list.getByRole('button');
  const last = cards.nth((await cards.count()) - 1);
  await expect(last).toContainText('Chùa');
  await expect(last).toContainText('Lạy Phật, cầu nguyện và cúng dường ở ngôi chùa ngoại ô.');
  const pic = last.locator('svg').first();
  await expect(pic).toBeVisible();
  await last.scrollIntoViewIfNeeded();
  await evidence(page, 'TC-012', 1);
  const b = (await pic.boundingBox())!;
  await evidence(page, 'TC-012', 'picture', { x: b.x - 4, y: b.y - 4, width: b.width + 8, height: b.height + 8 });
  // QA run 2026-12-01-0429, screenshot TC-012-picture (DPR 3)
  judged('TC-012', {
    'paifang gate: 4 red pillars, a high middle roof, two side roofs': true,
    "two-tier roof of the main hall": true,
  });
  // 2. Chọn thẻ "Chùa"
  await last.click();
  await expect(page).toHaveURL(new RegExp(`${TEMPLE}$`));
  await expect(page.locator('[data-screen="S32"]')).toBeVisible();
  await evidence(page, 'TC-012', 2);
});
