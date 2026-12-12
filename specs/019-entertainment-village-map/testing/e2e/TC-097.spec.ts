/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { clickAt, closeExtra, closeOpened, evidence, guideButton, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const state = async (page: Page) => { const v = await village(page); return { target: v.target, zoom: v.zoom, goal: v.goal, walking: v.player.walking }; };
const listInfo = (page: Page, sel: string) =>
  page.evaluate((s) => {
    const l = document.querySelector(s) as HTMLElement;
    const p = l.closest('.village-guide') as HTMLElement;
    const r = p.getBoundingClientRect();
    return { sh: l.scrollHeight, ch: l.clientHeight, gutter: l.offsetWidth - l.clientWidth, top: l.scrollTop, box: { x: r.x, y: r.y, w: r.width, h: r.height } };
  }, sel);
/** The focused row lies wholly inside its list's visible box. */
const focusedInside = (page: Page) =>
  page.evaluate(() => {
    const a = document.activeElement as HTMLElement;
    const l = a.closest('ul[role=menu]') as HTMLElement;
    const r = a.getBoundingClientRect();
    const b = l.getBoundingClientRect();
    return { name: a.textContent?.trim(), inside: r.top >= b.top - 0.5 && r.bottom <= b.bottom + 0.5 };
  });

async function touchSwipe(page: Page, x: number, y: number, dy: number) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let s = 1; s <= 6; s++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (dy * s) / 6 }] });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

for (const vp of [{ width: 640, height: 360, touch: true }, { width: 1280, height: 400, touch: false }]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:AC-14.9] TC-097 a short window: the menu scrolls by ${vp.touch ? 'swipe' : 'wheel and drag'} without a scrollbar or a map move (${tag})`, async ({ browser }) => {
    test.setTimeout(180000);
    const { page } = await newHv(browser, { viewport: { width: vp.width, height: vp.height }, hasTouch: vp.touch });
    await openMap(page);
    await clickAt(page, guideButton(page));
    const list = '#village-guide-menu';
    await expect(page.locator(list)).toBeVisible();
    await page.waitForTimeout(400);
    // 1.
    const i1 = await listInfo(page, list);
    console.log(`[TC-097] ${tag} menu`, JSON.stringify(i1));
    expect(i1.box.x >= 0 && i1.box.y >= 0 && i1.box.x + i1.box.w <= vp.width + 0.5 && i1.box.y + i1.box.h <= vp.height + 0.5, 'menu inside the window').toBe(true);
    expect(i1.sh, 'needs scrolling').toBeGreaterThan(i1.ch);
    expect(i1.gutter, 'no visible scrollbar').toBe(0);
    await evidence(page, 'TC-097', `${tag}-1`);
    const s0 = await state(page);
    const unchanged = async (step: string) => {
      await page.waitForTimeout(400);
      const s = await state(page);
      expect(s.target, `${step}: target`).toEqual(s0.target);
      expect(s.zoom, `${step}: zoom`).toBe(s0.zoom);
      expect(s.goal, `${step}: goal`).toEqual(s0.goal);
      expect(s.walking, `${step}: nothing chosen`).toBe(false);
      await expect(page.locator(list), `${step}: menu open`).toBeVisible();
    };
    const row = (await page.locator(`${list} [role=menuitem]`).nth(2).boundingBox())!;
    if (vp.touch) {
      // 2. swipe up 60 px starting on a row
      await touchSwipe(page, row.x + row.width / 2, row.y + row.height / 2, -60);
      await unchanged('2 swipe');
      const t = (await listInfo(page, list)).top;
      console.log(`[TC-097] ${tag} after swipe scrollTop`, t);
      expect(t, 'the list scrolled').not.toBe(i1.top);
    } else {
      // 3. wheel, then press on a row, drag up 40 px, release
      await page.mouse.move(row.x + row.width / 2, row.y + row.height / 2);
      await page.mouse.wheel(0, 80);
      await unchanged('3 wheel');
      const t1 = (await listInfo(page, list)).top;
      expect(t1, 'the wheel scrolled the list').not.toBe(i1.top);
      await page.locator(list).evaluate((l) => { l.scrollTop = 0; });
      const r2 = (await page.locator(`${list} [role=menuitem]`).nth(3).boundingBox())!;
      await page.mouse.move(r2.x + r2.width / 2, r2.y + r2.height / 2);
      await page.mouse.down();
      for (let s = 1; s <= 8; s++) await page.mouse.move(r2.x + r2.width / 2, r2.y + r2.height / 2 - 5 * s);
      await page.mouse.up();
      await unchanged('3 drag');
      const t2 = (await listInfo(page, list)).top;
      console.log(`[TC-097] ${tag} wheel ${t1}, drag ${t2}`);
      expect(t2, 'the drag scrolled the list').toBeGreaterThan(0);
    }
    // 4. End, Home (keyboard focus in the menu)
    if (!(await page.evaluate(() => !!document.activeElement?.closest('#village-guide-menu'))))
      await page.locator(`${list} [role=menuitem]`).first().focus();
    await page.keyboard.press('End');
    let f = await focusedInside(page);
    expect(f.name).toBe('Trang trại bò sữa');
    expect(f.inside, 'End: the focused row inside the menu').toBe(true);
    await page.keyboard.press('Home');
    f = await focusedInside(page);
    expect(f.name).toBe('Khu trò chơi');
    expect(f.inside, 'Home: the focused row inside the menu').toBe(true);
    // 5. "Giao tiếp" submenu
    for (let k = 0; k < 4; k++) await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Giao tiếp', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    const sub = '#village-guide-submenu';
    await expect(page.locator(sub)).toBeVisible();
    await page.waitForTimeout(400);
    const i5 = await listInfo(page, sub);
    console.log(`[TC-097] ${tag} submenu`, JSON.stringify(i5));
    expect(i5.box.x >= 0 && i5.box.y >= 0 && i5.box.x + i5.box.w <= vp.width + 0.5 && i5.box.y + i5.box.h <= vp.height + 0.5, 'submenu inside the window').toBe(true);
    expect(i5.sh, 'submenu needs scrolling').toBeGreaterThan(i5.ch);
    expect(i5.gutter, 'submenu: no visible scrollbar').toBe(0);
    await evidence(page, 'TC-097', `${tag}-5`);
    const srow = (await page.locator(`${sub} [role=menuitem]`).nth(2).boundingBox())!;
    if (vp.touch) await touchSwipe(page, srow.x + srow.width / 2, srow.y + srow.height / 2, -60);
    else {
      await page.mouse.move(srow.x + srow.width / 2, srow.y + srow.height / 2);
      await page.mouse.wheel(0, 80);
    }
    await page.waitForTimeout(400);
    const s5 = await state(page);
    expect(s5.target).toEqual(s0.target);
    expect(s5.zoom).toBe(s0.zoom);
    expect(s5.walking).toBe(false);
    expect((await listInfo(page, sub)).top, 'the submenu scrolled').toBeGreaterThan(0);
    if (!(await page.evaluate(() => !!document.activeElement?.closest('#village-guide-submenu'))))
      await page.locator(`${sub} [role=menuitem]`).first().focus();
    await page.keyboard.press('End');
    f = await focusedInside(page);
    expect(f.name).toBe('Sân bay');
    expect(f.inside, 'End: "Sân bay" inside the submenu').toBe(true);
  });
}
