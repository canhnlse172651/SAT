/* eslint-disable @typescript-eslint/no-explicit-any */
// Updated 2026-12-08 (V26-100): the water-drop style is checked on the 4 round buttons only; the menu is the dark frame of AC-16.5.
// Updated 2026-12-09 (V26-105): the 4 buttons have a thin DARK edge + a thin light streak inside the top edge (not a light rim).
import { expect, test } from '@playwright/test';
import { HD, PHONE, clickAt, closeExtra, closeOpened, evidence, guideButton, judged, newHv, openMap } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const PARTS: Record<string, string> = {
  'Phóng to': '[aria-label="Phóng to"]',
  'Thu nhỏ': '[aria-label="Thu nhỏ"]',
  'Về nhân vật': '[aria-label="Về nhân vật"]',
  'Chỉ đường': '.village-zoom__guide',
  menu: '.village-guide',
};

for (const vp of [HD, PHONE]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:AC-16.1] TC-093 water-drop buttons without backdrop blur, a thin dark edge and a light streak inside the top edge; the menu a dark frame without blur (${tag})`, async ({ browser }) => {
    test.setTimeout(180000);
    const { page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    await clickAt(page, guideButton(page));
    await expect(page.locator('#village-guide-menu')).toBeVisible();
    await page.waitForTimeout(500);
    const read = await page.evaluate((parts) => {
      const nums = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
      const alpha = (c: string) => { if (c === 'transparent') return 0; const n = nums(c); return n.length > 3 ? n[3]! : 1; };
      const colours = (s: string) => [...s.matchAll(/rgba?\([^)]+\)/g)].map((m) => m[0]);
      const lumOf = (c: string) => { const [r = 0, g = 0, b = 0] = nums(c); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
      const one = (e: Element) => {
        const s = getComputedStyle(e);
        const pseudo = ['::before', '::after'].map((p) => getComputedStyle(e, p)).filter((p) => p.content !== 'none' && p.content !== 'normal');
        // a background image drawn as a hairline (a row divider: background-size ≤ 2 px high or wide) is a line, not a layer
        const hair = s.backgroundSize.split(',').every((z) => z.trim().split(/\s+/).some((v) => /px$/.test(v) && parseFloat(v) <= 2));
        const imgAlpha = hair ? 0 : Math.max(0, ...colours(s.backgroundImage).map(alpha));
        return {
          a: 1 - (1 - alpha(s.backgroundColor)) * (1 - imgAlpha),
          bg: s.backgroundColor,
          size: s.backgroundSize,
          img: s.backgroundImage.slice(0, 160),
          bfNone: (s.backdropFilter || 'none') === 'none' && ((s as any).webkitBackdropFilter || 'none') === 'none',
          bf: `${s.backdropFilter} / ${(s as any).webkitBackdropFilter}`,
          border: `${s.borderTopWidth} ${s.borderTopColor}`,
          bw: parseFloat(s.borderTopWidth),
          borderLight: lumOf(s.borderTopColor) > 0.6 && alpha(s.borderTopColor) > 0,
          // every side of the edge: a dark colour (≤ 0.25 luminance), visible
          borderDark: ['Top', 'Right', 'Bottom', 'Left'].every((k) => { const c = (s as any)[`border${k}Color`]; return lumOf(c) <= 0.25 && alpha(c) > 0.5 && parseFloat((s as any)[`border${k}Width`]) > 0; }),
          // a thin light streak inside the top edge: an inset shadow pushed down 1 – 2 px, not blurred, no spread, light
          topStreak: s.boxShadow.split(/,(?![^(]*\))/).some((sh) => {
            if (!/inset/.test(sh)) return false;
            const c = colours(sh)[0] ?? '';
            const px = (sh.replace(/rgba?\([^)]+\)/, '').match(/-?[\d.]+px/g) ?? []).map(parseFloat);
            const [ox = 0, oy = 0, blur = 0, spread = 0] = px;
            return ox === 0 && oy > 0 && oy <= 2 && blur <= 1 && spread === 0 && lumOf(c) > 0.6 && alpha(c) > 0.15;
          }),
          insetLight: /inset/.test(s.boxShadow) && colours(s.boxShadow).some((c) => lumOf(c) > 0.6 && alpha(c) > 0.15),
          shadow: s.boxShadow.slice(0, 200),
          highlight: /gradient/.test(s.backgroundImage) || pseudo.some((p) => /gradient/.test(p.backgroundImage) || (alpha(p.backgroundColor) > 0 && lumOf(p.backgroundColor) > 0.6)),
        };
      };
      const out: Record<string, any> = {};
      for (const [k, sel] of Object.entries(parts)) out[k] = one(document.querySelector(sel)!);
      // the rows of the menu: their own backgrounds stack on the menu's
      const rows = [...document.querySelectorAll('#village-guide-menu > li, #village-guide-menu [role=menuitem]')].map(one);
      out.rowsMax = Math.max(0, ...rows.map((r) => r.a));
      out.rowsOpaque = rows.map((r, i) => [i, r.a, r.bg, r.img, r.size]).filter((r) => (r[1] as number) > 0);
      return out;
    }, PARTS);
    console.log(`[TC-093] ${tag}`, JSON.stringify(read, null, 0));
    console.log(`[TC-093] ${tag} rows with a background`, JSON.stringify(read.rowsOpaque));
    for (const k of Object.keys(PARTS)) {
      const p = read[k];
      expect(p.bfNone, `${k}: backdrop-filter none (${p.bf})`).toBe(true);
      if (k === 'menu') {
        // V26-100: not a water drop (no sheen) but the dark frame of AC-16.5 — translucent so the map stays recognisable
        const [r = 0, g = 0, b = 0, a = 1] = (p.bg.match(/[\d.]+/g) ?? []).map(Number);
        expect(Math.max(r, g, b), `menu: a dark frame (${p.bg})`).toBeLessThan(80);
        expect(a, `menu: translucent (${p.bg})`).toBeLessThanOrEqual(0.75);
        expect(p.highlight, `menu: no water-drop highlight (${p.img})`).toBe(false);
        expect(read.rowsMax, 'menu rows: no own background at rest').toBe(0);
        continue;
      }
      expect(p.a, `${k}: total opacity ≤ 0.70 (bg ${p.bg} / ${p.img})`).toBeLessThanOrEqual(0.7);
      expect(p.bw > 0 && p.bw <= 2, `${k}: a thin edge (${p.border})`).toBe(true);
      expect(p.borderDark, `${k}: the edge is dark, not light (${p.border})`).toBe(true);
      expect(p.borderLight, `${k}: no light rim (${p.border})`).toBe(false);
      expect(p.topStreak, `${k}: a thin light streak inside the top edge (${p.shadow})`).toBe(true);
      expect(p.highlight, `${k}: a highlight (${p.img})`).toBe(true);
    }
    await evidence(page, 'TC-093', tag);
    judged('TC-093', { 'the map shows clearly, not blurred, through the 4 buttons; recognisable, not blurred, through the dark menu': true });
  });
}
