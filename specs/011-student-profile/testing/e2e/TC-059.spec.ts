// "Trang bị của tôi" as small square picture tiles: Nữ + Chung, grouped, catalogue order, stars, worn marks; opens ≤ 1 s.
import { type Page, expect, test } from '@playwright/test';
import { closeExtra, closeOpened, evidence, newHv, own, ownedPart, wardrobe } from './helpers';
import { ALL34, body, closeBtn, openBtn, openDialog, saveFigure, tileNames, tiles } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const GROUPS: [string, number][] = [['Nón', 6], ['Áo', 4], ['Quần / Váy', 4], ['Bộ trang phục', 2], ['Phụ kiện', 8], ['Giày dép', 4]];
const FEMALE_ORDER = [
  'Mũ lưỡi trai', 'Mũ len', 'Nơ cài tóc', 'Mũ phù thủy', 'Vương miện', 'Nón lá',
  'Áo sơ mi', 'Áo hoodie', 'Áo len', 'Áo khoác',
  'Quần dài', 'Quần yếm', 'Váy ngắn', 'Váy xòe',
  'Đầm búp bê xòe', 'Áo dài Việt Nam',
  'Kính tròn', 'Ba lô', 'Áo choàng', 'Gậy phép thuật', 'Đôi cánh', 'Cờ Việt Nam', 'Thanh kiếm', 'Tấm bằng "HSK9"',
  'Dép xăng-đan', 'Dép lê', 'Giày da', 'Bốt',
];
const PREMIUM = ['Vương miện', 'Nón lá', 'Đầm búp bê xòe', 'Áo dài Việt Nam', 'Cờ Việt Nam', 'Thanh kiếm', 'Tấm bằng "HSK9"'];
const MALE_ONLY = ['Mũ phớt', 'Áo vest', 'Áo đấu bóng đá', 'Áo dài khăn đóng', 'Cà vạt', 'Giày đá bóng'];

async function modalTimes(page: Page, n: number) {
  const t: number[] = [];
  for (let i = 0; i < n; i++) {
    await page.evaluate(() => performance.clearMarks());
    await openBtn(page).click();
    await expect(wardrobe(page)).toBeVisible();
    await expect.poll(() => page.evaluate(() => performance.getEntriesByName('fg:modal-ready').length)).toBeGreaterThan(0);
    t.push(await page.evaluate(() => {
      const a = performance.getEntriesByName('fg:modal-open')[0]!.startTime;
      const b = performance.getEntriesByName('fg:modal-ready')[0]!.startTime;
      return b - a;
    }));
    await closeBtn(page).click();
    await expect(wardrobe(page)).toHaveCount(0);
  }
  return t;
}

for (const width of [360, 390]) {
  test(`[011:AC-16.24] [011:AC-16.27] [011:NFR-9] TC-059 lần một: 28 tiles of a Nữ figure owning all 34 items (${width} px)`, async ({ browser }) => {
    test.setTimeout(180_000);
    const { page } = await newHv(browser, { viewport: { width, height: 844 } });
    await saveFigure(page, body('female'));
    await own(page, ALL34);
    // 1. open, count per group, size, per row, no text
    await openDialog(page);
    await expect(tiles(page)).toHaveCount(28);
    const heads = await ownedPart(page).locator('.fg-owned__group').evaluateAll((gs) =>
      gs.map((g) => [g.querySelector('h4')?.textContent?.trim(), g.querySelectorAll('button.fg-tile').length]),
    );
    expect(heads).toEqual(GROUPS);
    const boxes = await tiles(page).evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height, Math.round(r.top), e.closest('.fg-owned__group')?.querySelector('h4')?.textContent?.trim()]; }));
    const sizes = new Set(boxes.map((b) => `${Math.round(b[0] as number)}x${Math.round(b[1] as number)}`));
    console.log(`[TC-059] ${width}: tile sizes`, [...sizes]);
    expect(sizes.size, 'all tiles the same size').toBe(1);
    for (const b of boxes) {
      expect(Math.abs((b[0] as number) - (b[1] as number)), 'square').toBeLessThanOrEqual(1);
      expect(b[0] as number).toBeGreaterThanOrEqual(64);
      expect(b[0] as number).toBeLessThanOrEqual(80);
    }
    const firstRow = boxes.filter((b) => b[3] === 'Phụ kiện').filter((b, _i, all) => b[2] === all[0]![2]).length;
    console.log(`[TC-059] ${width}: tiles in the first row of "Phụ kiện"`, firstRow);
    if (width === 360) expect(firstRow, '≥ 4 tiles per row at 360 px').toBeGreaterThanOrEqual(4);
    const visibleText = await tiles(page).evaluateAll((els) =>
      els.map((e) => {
        const n = e.querySelector('.fg-tile__name') as HTMLElement | null;
        if (!n) return '';
        const s = getComputedStyle(n);
        const r = n.getBoundingClientRect();
        const shown = s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0 && r.width > 1 && r.height > 1;
        return shown ? n.textContent : '';
      }).filter(Boolean),
    );
    expect(visibleText, 'no text on the tiles (name only on focus / hover)').toEqual([]);
    // 2. accessible names
    const names = await tileNames(page);
    expect(names.map((n) => n.replace(/, Cao cấp$/, ''))).toEqual(FEMALE_ORDER);
    for (const m of MALE_ONLY) expect(names.some((n) => n.startsWith(m)), `no tile of ${m}`).toBe(false);
    expect(names.filter((n) => n.endsWith(', Cao cấp'))).toEqual(PREMIUM.map((p) => `${p}, Cao cấp`));
    await expect(tiles(page).filter({ has: page.locator('.fg-tile__star') })).toHaveCount(7);
    const starred = await tiles(page).filter({ has: page.locator('.fg-tile__star') }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    expect(starred).toEqual(PREMIUM.map((p) => `${p}, Cao cấp`));
    await evidence(page, 'TC-059', `${width}-1`);
    // 4. open it several times: fg:modal-open → fg:modal-ready
    await closeBtn(page).click();
    const t = await modalTimes(page, 5);
    console.log(`[TC-059] ${width}: modal open → ready (ms)`, t.map(Math.round));
    for (const x of t) expect(x, 'opens fully ≤ 1 s').toBeLessThanOrEqual(1000);
  });
}

test('[011:AC-16.24] [011:AC-16.27] TC-059 lần hai: only the 6 owned items, worn ones marked (390 px)', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: { width: 390, height: 844 } });
  await own(page, ['hat:cap', 'hat:crown', 'top:hoodie', 'outfit:aoDai', 'accessory:flag', 'shoes:boots']);
  await saveFigure(page, body('female', { top: 'hoodie', accessory: 'flag' }));
  // 3. the tiles
  await openDialog(page);
  await expect(tiles(page)).toHaveCount(6);
  expect(await tileNames(page)).toEqual([
    'Mũ lưỡi trai', 'Vương miện, Cao cấp', 'Áo hoodie, Đang mặc', 'Áo dài Việt Nam, Cao cấp', 'Cờ Việt Nam, Cao cấp, Đang mặc', 'Bốt',
  ]);
  await expect(tiles(page).filter({ has: page.locator('.fg-tile__check') })).toHaveCount(2);
  const worn = await tiles(page).filter({ has: page.locator('.fg-tile__check') }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  expect(worn).toEqual(['Áo hoodie, Đang mặc', 'Cờ Việt Nam, Cao cấp, Đang mặc']);
  await expect(tiles(page).and(page.locator('[aria-pressed="true"]'))).toHaveCount(2);
  // the worn tiles have a highlighted border that the others do not
  const borders = await tiles(page).evaluateAll((els) => els.map((e) => [e.getAttribute('aria-pressed'), getComputedStyle(e).borderColor, getComputedStyle(e).outlineStyle, getComputedStyle(e).boxShadow]));
  console.log('[TC-059] borders', JSON.stringify(borders));
  const wornStyle = new Set(borders.filter((b) => b[0] === 'true').map((b) => b.slice(1).join('|')));
  const restStyle = new Set(borders.filter((b) => b[0] !== 'true').map((b) => b.slice(1).join('|')));
  for (const s of wornStyle) expect(restStyle.has(s), 'worn tiles look different').toBe(false);
  await evidence(page, 'TC-059', 'lan-hai');
});
