/* eslint-disable @typescript-eslint/no-explicit-any */
// Rewritten 2026-12-08 (V26-100): rows packed edge to edge with a thin separator (part of the row below), 2 px inner margin
// on top / bottom / left only, no right padding.
import { expect, test } from '@playwright/test';
import { HD, clickAt, closeExtra, closeOpened, evidence, guideButton, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[019:AC-16.4] TC-096 taps on the menu margin stay in the menu, the separator belongs to the row below, the glass edge of a button is the button', async ({ browser }) => {
  test.setTimeout(180000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  await clickAt(page, guideButton(page));
  const menu = page.locator('#village-guide-menu');
  await expect(menu).toBeVisible();
  await page.waitForTimeout(500);
  const panel = page.locator('.village-guide').first();
  const pb = (await panel.boundingBox())!;
  const rows = await page.locator('#village-guide-menu [role=menuitem]').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, t: e.textContent?.trim() }; }));
  console.log('[TC-096] panel', JSON.stringify(pb), 'rows', JSON.stringify(rows.slice(0, 4)));
  const hit = (x: number, y: number) =>
    page.evaluate(([px, py]) => {
      const e = document.elementFromPoint(px!, py!);
      return { inMenu: !!e?.closest('.village-guide'), row: e?.closest('[role=menuitem]')?.textContent?.trim() ?? null, tag: e?.tagName };
    }, [x, y]);
  // 1. the 2 px strip on the top edge (above the first row) and the 2 px strip on the left edge beside row 4
  const r1 = rows[0]!;
  const r4 = rows[3]!;
  const top: [number, number] = [r1.x + r1.w / 2, (pb.y + 1 + r1.y) / 2];
  const left: [number, number] = [(pb.x + 1 + r4.x) / 2, r4.y + r4.h / 2];
  const hTop = await hit(...top);
  const hLeft = await hit(...left);
  console.log('[TC-096] top strip', JSON.stringify(top), JSON.stringify(hTop), 'left strip', JSON.stringify(left), JSON.stringify(hLeft));
  expect(r1.y - (pb.y + 1), 'a 2 px inner margin above the first row').toBeCloseTo(2, 0);
  expect(r4.x - (pb.x + 1), 'a 2 px inner margin left of the rows').toBeCloseTo(2, 0);
  expect(pb.x + pb.width - 1 - (r4.x + r4.w), 'no right margin').toBeLessThanOrEqual(0.5);
  expect(hTop.inMenu && hTop.row === null, 'the top strip is the menu, not a row').toBe(true);
  expect(hLeft.inMenu && hLeft.row === null, 'the left strip is the menu, not a row').toBe(true);
  const v0 = await village(page);
  // the mouse has only been on the "Chỉ đường" button (never over the map): nothing highlighted yet
  expect(v0.highlight, 'precondition: nothing highlighted').toBeNull();
  const unchanged = async (step: string) => {
    await page.waitForTimeout(400);
    const v = await village(page);
    expect(v.goal, `${step}: goal`).toEqual(v0.goal);
    expect(Math.hypot(v.target[0] - v0.target[0], v.target[1] - v0.target[1]), `${step}: target`).toBeLessThan(0.01);
    expect(v.player.walking, `${step}: the chibi stands`).toBe(false);
    expect(v.highlight, `${step}: nothing chosen`).toBeNull();
    expect(v.guide, `${step}: no destination`).toBeNull();
    await expect(menu, `${step}: the menu stays open`).toBeVisible();
    await expect(page).toHaveURL(/\/giai-tri$/);
  };
  await page.mouse.click(...top);
  await unchanged('1 top strip');
  await page.mouse.click(...left);
  await unchanged('1 left strip');
  // 2. press on the top margin, drag 80 px
  await page.mouse.move(...top);
  await page.mouse.down();
  for (let s = 1; s <= 8; s++) await page.mouse.move(top[0] - 10 * s, top[1]);
  await page.mouse.up();
  await unchanged('2 drag on the top margin');
  await evidence(page, 'TC-096', 1);
  // 3. the thin separator on the top edge of row 2 ("Cửa hàng"), in its first pixel row
  const r2 = rows[1]!;
  expect(r2.t).toBe('Cửa hàng');
  expect(Math.abs(r2.y - (r1.y + r1.h)), 'rows packed edge to edge').toBeLessThan(0.5);
  const sep: [number, number] = [r2.x + r2.w / 2, r2.y + 0.5];
  const hSep = await hit(...sep);
  console.log('[TC-096] separator', JSON.stringify(sep), JSON.stringify(hSep));
  expect(hSep.row, 'the separator belongs to the row below').toBe('Cửa hàng');
  await page.mouse.click(...sep);
  await expect.poll(async () => (await village(page)).guide, { timeout: 3000 }).toBe('store');
  const v3 = await village(page);
  expect(v3.highlight, 'only the "Cửa hàng" destination, nothing behind the menu').toBe('store');
  expect(Math.hypot(v3.target[0] - v0.target[0], v3.target[1] - v0.target[1]) < 0.01 || v3.follow, 'no drag of the map').toBeTruthy();
  await expect(page).toHaveURL(/\/giai-tri$/);
  await evidence(page, 'TC-096', 2);
  // wait for the walk to end (precondition of step 4: the chibi stands)
  await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking; }, { timeout: 60_000 }).toBe(true);
  await expect(page).toHaveURL(/\/giai-tri$/);
  // 4. close the menu if still open, tap the glass near the edge of "Phóng to"
  if (await menu.isVisible().catch(() => false)) {
    await clickAt(page, guideButton(page));
    await expect(menu).toBeHidden();
  }
  const zb = (await page.getByRole('button', { name: 'Phóng to' }).boundingBox())!;
  const r = Math.min(zb.width, zb.height) / 2;
  const edge: [number, number] = [zb.x + zb.width / 2 + (r - 4) * Math.SQRT1_2, zb.y + zb.height / 2 - (r - 4) * Math.SQRT1_2];
  const topEl = await page.evaluate(([px, py]) => document.elementFromPoint(px!, py!)?.closest('button')?.getAttribute('aria-label'), edge);
  console.log('[TC-096] edge point', JSON.stringify(edge), topEl);
  const before = await village(page);
  await page.mouse.click(...edge);
  await page.waitForTimeout(500);
  const after = await village(page);
  expect(after.zoom, 'the map zoomed in').toBeGreaterThan(before.zoom);
  expect(after.goal, 'no destination').toBeNull();
  expect(after.player.walking).toBe(false);
  expect(after.follow, 'no drag of the map').toBe(before.follow);
  await evidence(page, 'TC-096', 3);
});
