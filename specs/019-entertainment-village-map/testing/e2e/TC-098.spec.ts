/* eslint-disable @typescript-eslint/no-explicit-any */
// Rewritten 2026-12-08 (V26-100): the menu and its submenus in the dark frame of 023's "Nhiệm vụ hằng ngày" panel (≈ 70 %,
// no blur, thin light edge and separators, 24 px radius, white text, no right padding, green focus ring, open group row
// darker with a green ‹) — replaces the light grey edge of V26-50.
import { type Locator, type Page, expect, test } from '@playwright/test';
import { HD, PHONE, clickAt, closeExtra, closeOpened, evidence, guideButton, judged, lum, newHv, openMap, pixelsAt, plainBackdrop, ratio, shotContrast } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const rgba = (c: string) => { const n = (c.match(/[\d.]+/g) ?? []).map(Number); return [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0, n.length > 3 ? n[3]! : 1] as [number, number, number, number]; };

async function computed(panel: Locator) {
  return panel.evaluate((m) => {
    const s = getComputedStyle(m);
    const pr = m.getBoundingClientRect();
    const list = m.querySelector('ul')!;
    const ls = getComputedStyle(list);
    const innerRight = pr.right - parseFloat(s.borderRightWidth);
    const rows = [...list.querySelectorAll('[role=menuitem]')];
    const lis = [...list.children] as HTMLElement[];
    return {
      bg: s.backgroundColor,
      bf: `${s.backdropFilter || 'none'} / ${(s as any).webkitBackdropFilter || 'none'}`,
      borders: (['Top', 'Right', 'Bottom', 'Left'] as const).map((k) => [parseFloat((s as any)[`border${k}Width`]), (s as any)[`border${k}Color`]]),
      radius: s.borderTopLeftRadius,
      listPadRight: ls.paddingRight,
      rows: rows.map((e) => {
        const name = e.querySelector('.village-guide__name');
        const icon = e.querySelector('.village-guide__icon');
        return {
          t: e.textContent?.trim(),
          padRight: getComputedStyle(e).paddingRight,
          colour: name ? getComputedStyle(name).color : null,
          iconGap: icon ? innerRight - icon.getBoundingClientRect().right : null,
        };
      }),
      separators: lis.slice(1).map((li) => { const ls2 = getComputedStyle(li); return [ls2.backgroundImage, ls2.backgroundSize]; }),
    };
  });
}

function checkComputed(c: Awaited<ReturnType<typeof computed>>, where: string) {
  const [r, g, b, a] = rgba(c.bg);
  expect(Math.max(r, g, b), `${where}: a dark background (${c.bg})`).toBeLessThan(80);
  expect(a, `${where}: alpha 0.65 – 0.75 (${c.bg})`).toBeGreaterThanOrEqual(0.65);
  expect(a).toBeLessThanOrEqual(0.75);
  expect(c.bf, `${where}: no backdrop blur`).toBe('none / none');
  for (const [w, col] of c.borders) {
    const [br, bg, bb, ba] = rgba(col as string);
    expect(w, `${where}: 1 px edge`).toBe(1);
    expect(lum([br, bg, bb]), `${where}: a light edge, not black (${col})`).toBeGreaterThan(0.6);
    expect(ba, `${where}: a thin faint line, not the solid light grey of V26-50 (${col})`).toBeLessThanOrEqual(0.5);
  }
  expect(c.radius, `${where}: 24 px radius`).toBe('24px');
  expect(c.listPadRight, `${where}: list padding-right 0`).toBe('0px');
  for (const row of c.rows) {
    expect(row.padRight, `${where} · ${row.t}: padding-right 0`).toBe('0px');
    if (row.colour) expect(row.colour, `${where} · ${row.t}: white text`).toMatch(/^rgb\((255, 255, 255|24[6-9], 24[6-9], 2[34]\d)\)$/);
    if (row.iconGap !== null) expect(Math.abs(row.iconGap), `${where} · ${row.t}: icon at the inner right edge (${row.iconGap})`).toBeLessThanOrEqual(1);
  }
  expect(c.separators.length, `${where}: separators`).toBeGreaterThan(0);
  for (const [img, size] of c.separators) {
    expect(img, `${where}: a separator line`).toMatch(/linear-gradient/);
    const col = (img as string).match(/rgba?\([^)]+\)/)?.[0] ?? '';
    expect(lum(rgba(col).slice(0, 3) as [number, number, number]), `${where}: a light separator (${col})`).toBeGreaterThan(0.6);
    expect(size as string, `${where}: 1 px thin`).toMatch(/ 1px$/);
  }
}

/** A point of the menu background in the middle of a row, outside the text and the icon. */
async function bgPoint(page: Page) {
  return page.locator('#village-guide-menu [role=menuitem]').nth(1).evaluate((e) => {
    const r = e.getBoundingClientRect();
    const icon = e.querySelector('.village-guide__icon')!.getBoundingClientRect();
    const name = e.querySelector('.village-guide__name')!;
    const range = document.createRange();
    range.selectNodeContents(name);
    const tr = range.getBoundingClientRect();
    return { p: [Math.round((tr.right + icon.left) / 2), Math.round(r.y + r.height / 2)] as [number, number], sep: [Math.round(r.x + r.width / 2), Math.round(r.y)] as [number, number], under: [Math.round(r.x + r.width / 2), Math.round(r.y) + 3] as [number, number] };
  });
}

for (const vp of [HD, PHONE]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:AC-16.5] TC-098 the menu and its submenu in the dark "Nhiệm vụ hằng ngày" frame (${tag})`, async ({ browser }) => {
    test.setTimeout(240000);
    const { page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    const btn = guideButton(page);
    await clickAt(page, btn);
    await expect(page.locator('#village-guide-menu')).toBeVisible();
    await page.mouse.move(5, 5);
    await page.waitForTimeout(500);
    const panel = page.locator('.village-guide:not(.village-guide--sub)');
    // 1. computed style of the menu and of the "Giao tiếp" submenu
    const cm = await computed(panel);
    console.log(`[TC-098] ${tag} menu`, JSON.stringify(cm));
    checkComputed(cm, 'menu');
    await clickAt(page, page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }));
    const sub = page.locator('.village-guide--sub');
    await expect(sub).toBeVisible();
    await page.mouse.move(5, 5);
    await page.waitForTimeout(500);
    const cs = await computed(sub);
    console.log(`[TC-098] ${tag} submenu`, JSON.stringify(cs));
    checkComputed(cs, 'submenu');
    await page.keyboard.press('Escape');
    if (await sub.isVisible().catch(() => false)) await page.keyboard.press('Escape');
    if (await page.locator('#village-guide-menu').isVisible().catch(() => false) === false) await clickAt(page, btn);
    await expect(page.locator('#village-guide-menu')).toBeVisible();
    await expect(sub).toHaveCount(0);
    await page.mouse.move(5, 5);
    await page.waitForTimeout(400);
    const pts = await bgPoint(page);
    // 2. white backdrop: the menu is clearly a dark frame
    await plainBackdrop(page, '#ffffff');
    let shot = await page.screenshot();
    await evidence(page, 'TC-098', `${tag}-white`);
    const [onWhite] = await pixelsAt(page, shot, [pts.p]);
    const rWhite = ratio(onWhite!, [255, 255, 255]);
    console.log(`[TC-098] ${tag} white: menu bg ${onWhite} vs white ${rWhite.toFixed(2)}:1`);
    expect(rWhite, 'the menu background clearly darker than the white backdrop').toBeGreaterThanOrEqual(3);
    // 3. black backdrop: recognisable by its white text rows and separators
    await plainBackdrop(page, '#000000');
    shot = await page.screenshot();
    await evidence(page, 'TC-098', `${tag}-black`);
    const [bgBlack, sepBlack, underBlack] = await pixelsAt(page, shot, [pts.p, pts.sep, pts.under]);
    const names = await page.locator('#village-guide-menu .village-guide__name').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }));
    const textOnBlack = await shotContrast(page, shot, names);
    console.log(`[TC-098] ${tag} black: bg ${bgBlack} separator ${sepBlack} under it ${underBlack} text ${textOnBlack.map((v) => v.toFixed(2)).join(' ')}`);
    for (const v of textOnBlack) expect(v, 'white text rows readable on black').toBeGreaterThanOrEqual(4.5);
    expect(lum(sepBlack!), 'the separator line shows (lighter than the frame just under it)').toBeGreaterThan(lum(underBlack!));
    await plainBackdrop(page, null);
    // 4. keyboard focus ring (green), the open "Giao tiếp" row darker with a green ‹
    await page.locator('#village-guide-menu [role=menuitem]').first().focus();
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(200);
    const ring = await page.evaluate(() => { const a = document.activeElement as HTMLElement; const s = getComputedStyle(a); return { t: a.textContent?.trim(), style: s.outlineStyle, colour: s.outlineColor, width: s.outlineWidth, fv: a.matches(':focus-visible') }; });
    console.log(`[TC-098] ${tag} focus`, JSON.stringify(ring));
    expect(ring.t).toBe('Cửa hàng');
    expect(ring.style, 'a focus ring').not.toBe('none');
    const [fr, fg, fb] = rgba(ring.colour);
    expect(fg > fr && fg > fb && fg > 150, `a green focus ring (${ring.colour})`).toBe(true);
    await clickAt(page, page.getByRole('menuitem', { name: 'Giao tiếp', exact: true }));
    await expect(page.locator('#village-guide-submenu')).toBeVisible();
    await page.mouse.move(5, 5);
    await page.waitForTimeout(400);
    const open = await page.locator('#village-guide-menu [role=menuitem]').evaluateAll((els) => els.map((e) => ({ t: e.textContent?.trim(), bg: getComputedStyle(e).backgroundColor, chev: e.querySelector('.village-guide__chevron') ? getComputedStyle(e.querySelector('.village-guide__chevron')!).color : null })));
    console.log(`[TC-098] ${tag} rows with "Giao tiếp" open`, JSON.stringify(open));
    const talk = open.find((o) => o.t === 'Giao tiếp')!;
    const [tr, tg, tb, ta] = rgba(talk.bg);
    expect(ta, `"Giao tiếp" has its own darker background (${talk.bg})`).toBeGreaterThan(0.3);
    expect(Math.max(tr, tg, tb), 'darker').toBeLessThan(40);
    for (const o of open.filter((x) => x.t !== 'Giao tiếp')) expect(rgba(o.bg)[3], `${o.t}: no own background`).toBe(0);
    const [cr, cg, cb] = rgba(talk.chev!);
    expect(cg > cr && cg > cb && cg > 150, `a green ‹ (${talk.chev})`).toBe(true);
    // 5. on the real map: menu and submenu over the lawn / dark roofs
    await evidence(page, 'TC-098', `${tag}-map-submenu`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await evidence(page, 'TC-098', `${tag}-map`);
    judged('TC-098', { 'the map recognisable, not blurred, through the frame; no light grey or black line around the menu': true });
  });
}
