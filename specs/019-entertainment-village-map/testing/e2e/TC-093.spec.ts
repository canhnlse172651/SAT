/* eslint-disable @typescript-eslint/no-explicit-any */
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
  test(`[019:AC-16.1] TC-093 glass water drops: translucent, blurred, thin light rim, a highlight (${tag})`, async ({ browser }) => {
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
          blur: /blur\(/.test(s.backdropFilter) || /blur\(/.test((s as any).webkitBackdropFilter ?? ''),
          bf: s.backdropFilter,
          border: `${s.borderTopWidth} ${s.borderTopColor}`,
          bw: parseFloat(s.borderTopWidth),
          borderLight: lumOf(s.borderTopColor) > 0.6 && alpha(s.borderTopColor) > 0,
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
      expect(p.blur, `${k}: backdrop-filter blur (${p.bf})`).toBe(true);
      const total = k === 'menu' ? 1 - (1 - p.a) * (1 - read.rowsMax) : p.a;
      expect(total, `${k}: total opacity ≤ 0.70 (bg ${p.bg} / ${p.img})`).toBeLessThanOrEqual(0.7);
      expect(p.bw <= 2 && (p.borderLight || p.insetLight), `${k}: a thin light rim (${p.border}; ${p.shadow})`).toBe(true);
      expect(p.highlight, `${k}: a highlight (${p.img})`).toBe(true);
    }
    await evidence(page, 'TC-093', tag);
    judged('TC-093', { 'the map shows through the buttons and the menu in the screenshot': true });
  });
}
