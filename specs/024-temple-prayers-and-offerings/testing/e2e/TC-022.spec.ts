import { type Page, expect, test } from '@playwright/test';
import {
  CUSHIONS,
  HD,
  PHONE,
  TEMPLE,
  closeOpened,
  evidence,
  inHall,
  newHv,
  openMap,
  openPrayer,
  openTemple,
  prayerBox,
  sitOn,
  tapWorld,
  temple,
  templeItem,
  waitStill,
} from './helpers';

test.afterEach(closeOpened);

const COURT = 'Sân chùa';
const ENTER = 'Vào chánh điện';

/**
 * What one reading of step 1 sees: the area name of the top bar, the scene's area, every element whose text or accessible
 * attributes hold "Sân chùa", every button / link / menu item / option named "Vào chánh điện", and the accessibility tree.
 */
async function read(page: Page, tag: string) {
  const dom = await page.evaluate(
    ([court, enter]) => {
      const attrs = ['aria-label', 'title', 'alt', 'aria-description', 'placeholder', 'value'];
      let courtText = 0;
      let enterText = 0;
      for (const el of document.querySelectorAll('*')) {
        const own = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent ?? '').join(' ');
        const a = attrs.map((k) => el.getAttribute(k) ?? '').join(' ');
        if (own.includes(court!) || a.includes(court!)) courtText++;
        if (own.includes(enter!) || a.includes(enter!)) enterText++;
      }
      return { courtText, enterText };
    },
    [COURT, ENTER],
  );
  let named = 0;
  for (const role of ['button', 'link', 'menuitem', 'option', 'tab'] as const)
    named += await page.getByRole(role, { name: ENTER, includeHidden: true }).count();
  const tree = await page.locator('body').ariaSnapshot();
  const st = await temple(page);
  const r = {
    tag,
    bar: (await page.locator('.temple-bar__area').innerText()).trim(),
    area: st.area,
    courtText: dom.courtText,
    enterText: dom.enterText,
    enterNamed: named,
    treeCourt: tree.includes(COURT),
    treeEnter: tree.includes(ENTER),
  };
  return r;
}
function expectNone(r: Awaited<ReturnType<typeof read>>) {
  expect.soft(r.bar, `${r.tag}: area name`).toBe('Chánh điện');
  expect.soft(r.area, `${r.tag}: scene area`).toBe('hall');
  expect.soft(r.courtText, `${r.tag}: elements with "Sân chùa"`).toBe(0);
  expect.soft(r.treeCourt, `${r.tag}: "Sân chùa" in the accessibility tree`).toBe(false);
  expect.soft(r.enterNamed, `${r.tag}: buttons / links / items named "Vào chánh điện"`).toBe(0);
  expect.soft(r.enterText, `${r.tag}: elements with "Vào chánh điện"`).toBe(0);
  expect.soft(r.treeEnter, `${r.tag}: "Vào chánh điện" in the accessibility tree`).toBe(false);
}

/** Step 4: Tab through every focusable element of S32 (until the focus comes back round), the accessible names seen. */
async function tabNames(page: Page) {
  await page.locator('body').focus();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const names: string[] = [];
  let first: string | null = null;
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const n = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      if (!e || e === document.body) return null;
      const id = `${e.tagName}|${e.className}|${e.getAttribute('aria-label') ?? ''}|${(e.textContent ?? '').trim().slice(0, 60)}`;
      return { id, name: (e.getAttribute('aria-label') ?? e.textContent ?? '').trim() };
    });
    if (!n) continue;
    if (first === n.id) break;
    first ??= n.id;
    names.push(n.name);
  }
  return names;
}

for (const vp of [PHONE, HD])
  test(`[024:AC-4.3] TC-022 S32 has no "Sân chùa" and no "Vào chánh điện"; the area is always "Chánh điện" (${vp.width}×${vp.height})`, async ({ browser }) => {
    test.setTimeout(240_000);
    const { page } = await newHv(browser, { viewport: vp });
    const w = vp.width;
    const reads: Awaited<ReturnType<typeof read>>[] = [];
    // 1. Mở S32 bằng /giai-tri/chua, đọc tên khu vực, tìm "Sân chùa" / "Vào chánh điện"
    await openTemple(page);
    await inHall(page);
    reads.push(await read(page, '1 link'));
    await evidence(page, 'TC-022', `${w}-1`);
    // 2. Mở S26, chạm "Chùa" (danh sách tương đương), chờ S32 mở, lặp bước 1
    await openMap(page);
    await templeItem(page).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${TEMPLE}$`));
    await expect.poll(async () => (await temple(page)).you, { timeout: 30_000 }).not.toBeNull();
    await inHall(page);
    reads.push(await read(page, '2 from S26'));
    await evidence(page, 'TC-022', `${w}-2`);
    // 3. Chạm một điểm sàn, chờ nhân vật dừng; ngồi bồ đoàn; mở / đóng "Cầu nguyện" (only while seated); "Đứng dậy"
    const between = { x: (CUSHIONS[8]!.x + CUSHIONS[9]!.x) / 2, z: (CUSHIONS[8]!.z + CUSHIONS[14]!.z) / 2 };
    await tapWorld(page, between);
    await page.waitForTimeout(300);
    await waitStill(page);
    reads.push(await read(page, '3 walked'));
    await sitOn(page, 15);
    reads.push(await read(page, '3 seated'));
    await openPrayer(page);
    reads.push(await read(page, '3 prayer box open'));
    await page.keyboard.press('Escape');
    await expect(prayerBox(page)).toHaveCount(0);
    reads.push(await read(page, '3 prayer box closed'));
    await page.getByRole('button', { name: 'Đứng dậy' }).click();
    await expect.poll(async () => (await temple(page)).you?.pose, { timeout: 10_000 }).not.toBe('kneel');
    await waitStill(page);
    reads.push(await read(page, '3 stood up'));
    await evidence(page, 'TC-022', `${w}-3`);
    // 4. Chỉ bàn phím: Tab qua mọi phần tử nhận tiêu điểm của S32, ghi tên trợ năng
    const names = await tabNames(page);
    reads.push(await read(page, '4 keyboard'));
    console.log(JSON.stringify({ reads, names }));
    for (const r of reads) expectNone(r);
    expect.soft(names.length, 'step 4: focusable elements reached').toBeGreaterThan(0);
    expect.soft(names.filter((n) => n.includes(ENTER) || n.includes(COURT)), 'step 4: no "Vào chánh điện" / "Sân chùa"').toEqual([]);
  });
