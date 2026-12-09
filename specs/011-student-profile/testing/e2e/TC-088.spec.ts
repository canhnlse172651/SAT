// A Nam figure owning all 34 items at 360 px: 28 tiles (Nam + Chung) in catalogue order, targets ≥ 44 px, no horizontal scroll.
import { expect, test } from '@playwright/test';
import { closeExtra, closeOpened, evidence, newHv, own, ownedPart, wardrobe } from './helpers';
import { ALL34, body, openDialog, saveFigure, tileNames, tiles } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const MALE_ORDER = [
  'Mũ lưỡi trai', 'Mũ len', 'Mũ phù thủy', 'Mũ phớt', 'Nón lá',
  'Áo sơ mi', 'Áo hoodie', 'Áo len', 'Áo khoác', 'Áo vest', 'Áo đấu bóng đá',
  'Quần dài', 'Quần yếm',
  'Áo dài khăn đóng',
  'Kính tròn', 'Ba lô', 'Áo choàng', 'Gậy phép thuật', 'Đôi cánh', 'Cà vạt', 'Cờ Việt Nam', 'Thanh kiếm', 'Tấm bằng "HSK9"',
  'Dép xăng-đan', 'Dép lê', 'Giày da', 'Bốt', 'Giày đá bóng',
];
const FEMALE_ONLY = ['Nơ cài tóc', 'Vương miện', 'Váy ngắn', 'Váy xòe', 'Đầm búp bê xòe', 'Áo dài Việt Nam'];

test('[011:AC-16.24] [011:NFR-10] TC-088 Nam + Chung tiles at 360 px', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: { width: 360, height: 800 } });
  await own(page, ALL34);
  await saveFigure(page, body('male'));
  // 1. count and order
  await openDialog(page);
  await expect(tiles(page)).toHaveCount(28);
  const names = await tileNames(page);
  expect(names.map((n) => n.split(', ')[0])).toEqual(MALE_ORDER);
  expect(names).toContain('Áo dài khăn đóng, Cao cấp');
  await expect(ownedPart(page).getByRole('button', { name: 'Áo dài khăn đóng, Cao cấp' }).locator('.fg-tile__star')).toHaveCount(1);
  for (const f of FEMALE_ONLY) expect(names.some((n) => n.startsWith(f)), `no ${f}`).toBe(false);
  const heads = await ownedPart(page).locator('.fg-owned__group h4').allTextContents();
  expect(heads.map((h) => h.trim())).toEqual(['Nón', 'Áo', 'Quần / Váy', 'Bộ trang phục', 'Phụ kiện', 'Giày dép']);
  // 2. touch targets and horizontal scroll
  const small = await tiles(page).evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length);
  expect(small, 'each tile ≥ 44 × 44 px').toBe(0);
  const over = await wardrobe(page).evaluate((d) =>
    [d, ...d.querySelectorAll<HTMLElement>('*')].filter((e) => (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(e).overflowX)).length,
  );
  const doc = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, 'no horizontal scroll in the dialog').toBe(0);
  expect(doc, 'no horizontal scroll of the page').toBeLessThanOrEqual(0);
  await evidence(page, 'TC-088', 1);
});
