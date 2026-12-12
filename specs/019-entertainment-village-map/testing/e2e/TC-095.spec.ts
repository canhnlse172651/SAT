/* eslint-disable @typescript-eslint/no-explicit-any */
// Updated 2026-12-08 (V26-100): the dark menu frame turns 0.97 opaque (the round buttons ≥ 0.95).
import { type Page, expect, test } from '@playwright/test';
import { HD, clickAt, closeExtra, closeOpened, evidence, guideButton, guideTo, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const PARTS = ['[aria-label="Phóng to"]', '[aria-label="Thu nhỏ"]', '[aria-label="Về nhân vật"]', '.village-zoom__guide', '.village-guide'];

/** Background opacity (colour alpha, or the strongest stop of a background image) and the box of each part. */
async function read(page: Page) {
  return page.evaluate((sels) => sels.map((s) => {
    const e = document.querySelector(s)!;
    const st = getComputedStyle(e);
    const alpha = (c: string) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return c === 'transparent' ? 0 : 1; const p = m[1]!.split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? Number(p[3]) : 1; };
    const imgA = [...st.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map((m) => alpha(m[0]));
    const a = Math.max(alpha(st.backgroundColor), ...imgA, 0);
    const r = e.getBoundingClientRect();
    return { s, a, bg: st.backgroundColor, img: st.backgroundImage.slice(0, 80), box: [r.x, r.y, r.width, r.height] };
  }), PARTS);
}

test('[019:AC-16.3] TC-095 reduced transparency, more contrast, forced colours: opaque, same places, everything works', async ({ browser }) => {
  test.setTimeout(300000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  const cdp = await page.context().newCDPSession(page);
  const openMenu = async () => { await clickAt(page, guideButton(page)); await expect(page.locator('#village-guide-menu')).toBeVisible(); await page.waitForTimeout(400); };
  const closeMenu = async () => { await clickAt(page, guideButton(page)); await expect(page.locator('#village-guide-menu')).toBeHidden(); };
  await openMenu();
  const normal = await read(page);
  await closeMenu();
  console.log('[TC-095] normal', JSON.stringify(normal.map((p) => [p.s, p.a])));
  for (const [name, value] of [['prefers-reduced-transparency', 'reduce'], ['prefers-contrast', 'more'], ['forced-colors', 'active']]) {
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: name!, value: value! }] });
    await page.waitForTimeout(500);
    const ok = await page.evaluate((q) => matchMedia(q).matches, `(${name}: ${value})`);
    expect(ok, `${name} emulated`).toBe(true);
    await openMenu();
    const now = await read(page);
    console.log(`[TC-095] ${name}`, JSON.stringify(now.map((p) => [p.s, p.a, p.bg])));
    await evidence(page, 'TC-095', name!);
    now.forEach((p, i) => {
      expect(p.a, `${name}: ${p.s} opaque`).toBeGreaterThanOrEqual(p.s === '.village-guide' ? 0.97 : 0.95);
      p.box.forEach((v, k) => expect(Math.abs(v - normal[i]!.box[k]!), `${name}: ${p.s} box[${k}]`).toBeLessThanOrEqual(1));
    });
    await closeMenu();
    // 2. zoom in, zoom out, a destination
    const z0 = (await village(page)).zoom;
    await clickAt(page, page.getByRole('button', { name: 'Phóng to' }));
    await expect.poll(async () => (await village(page)).zoom).toBeGreaterThan(z0);
    const z1 = (await village(page)).zoom;
    await clickAt(page, page.getByRole('button', { name: 'Thu nhỏ' }));
    await expect.poll(async () => (await village(page)).zoom).toBeLessThan(z1);
    await guideTo(page, name === 'prefers-contrast' ? 'Khu trò chơi' : 'Cửa hàng');
    await expect.poll(async () => { const v = await village(page); return v.goal !== null || v.player.walking; }, { timeout: 5000 }).toBe(true);
    await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking; }, { timeout: 60_000 }).toBe(true);
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: name!, value: name === 'forced-colors' ? 'none' : 'no-preference' }] });
  }
});
