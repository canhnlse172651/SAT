import { expect, test } from '@playwright/test';
import { HD, PHONE, bots, channelIcon, chatIcon, chatInput, city, closeOpened, evidence, foldButton, openCity, startChat } from './helpers';

test.afterEach(closeOpened);

/** Total opacity from the element up to `.city-layer` (background-color alphas + 0,07 per white highlight in background-image). */
const drop = (loc: import('@playwright/test').Locator) =>
  loc.first().evaluate((el) => {
    let total = 0;
    let n: HTMLElement | null = el as HTMLElement;
    const parts: string[] = [];
    while (n && !n.classList.contains('city-layer')) {
      const c = getComputedStyle(n);
      const v = (c.backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
      const a = v.length === 4 ? v[3]! : v.length ? 1 : 0;
      const hi = (c.backgroundImage.match(/rgba\(255, 255, 255, ([\d.]+)\)/g) ?? []).length;
      total = 1 - (1 - total) * (1 - a);
      for (let i = 0; i < hi; i++) total = 1 - (1 - total) * (1 - 0.07);
      parts.push(`${n.className}:${c.backgroundColor}/${c.backdropFilter}`);
      n = n.parentElement;
    }
    const c = getComputedStyle(el);
    return { total, backdrop: c.backdropFilter || 'none', blur: /blur\(/.test(c.backdropFilter), bw: parseFloat(c.borderTopWidth), border: c.borderTopWidth + ' ' + c.borderTopColor, bc: c.borderTopColor, shadow: c.boxShadow, image: c.backgroundImage !== 'none', parts };
  });

test('[020:AC-12.5] TC-094 round chat buttons + badges, the floating "Trò chuyện" and speech bubbles are light water drops like 019\'s "Phóng to": no backdrop blur (V26-99), total opacity ≤ 0,70, one highlight; round buttons + floating "Trò chuyện" with the thin dark edge of 019\'s "Phóng to", speech bubbles with a thin light edge (V26-104)', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const vp of [HD, PHONE]) {
    const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường'], { viewport: vp });
    for (const hv of [a!, b!, c!]) await openCity(hv.page);
    await bots(a!.page, 2, false);
    const floating = await drop(a!.page.locator('.city-tag__chat')); // while A is free (busy HVs have none)
    await startChat(a!, b!);
    await foldButton(a!.page).click();
    await chatInput(b!.page, 'Trần An').fill('Bong bóng');
    await chatInput(b!.page, 'Trần An').press('Enter');
    await expect(a!.page.locator('.city-bubble').first()).toBeVisible();
    const got = {
      channelIcon: await drop(channelIcon(a!.page)),
      chatIcon: await drop(chatIcon(a!.page)),
      floatingChat: floating,
      bubble: await drop(a!.page.locator('.city-bubble')),
      badge: await drop(a!.page.locator('.city-round__badge')).catch(() => null),
      zoomIn019: await drop(a!.page.getByRole('button', { name: 'Phóng to' })).catch(() => null),
    };
    console.log('TC-094', vp.width, JSON.stringify(Object.fromEntries(Object.entries(got).map(([k, v]) => [k, v && { total: v.total.toFixed(3), backdrop: v.backdrop, border: v.border, shadow: v.shadow, image: v.image }]))));
    await evidence(a!.page, 'TC-094', vp.width);
    expect(got.zoomIn019, '019 "Phóng to" found').not.toBeNull();
    expect(got.zoomIn019!.backdrop, '019 "Phóng to" backdrop-filter').toBe('none');
    const zc = (got.zoomIn019!.bc.match(/[\d.]+/g) ?? []).map(Number);
    expect(zc[0]! + zc[1]! + zc[2]!, `019 "Phóng to" edge is dark (${got.zoomIn019!.border})`).toBeLessThan(300);
    expect(got.badge, 'badge on the folded private chat button').not.toBeNull();
    for (const [k, v] of Object.entries(got)) {
      if (!v) continue;
      expect(v.backdrop, `${k} backdrop-filter`).toBe('none');
      if (k === 'zoomIn019' || k === 'badge') continue;
      expect(v.total, `${k} total opacity`).toBeLessThanOrEqual(0.7);
      expect(v.image, `${k} highlight`).toBe(true);
      const bc = (v.bc.match(/[\d.]+/g) ?? []).map(Number);
      // V26-104: the round chat buttons and the floating "Trò chuyện" have the thin dark edge of 019's "Phóng to"; the speech
      // bubbles keep a thin light edge. Soft: the other checks still run on both sizes when an edge is off.
      expect.soft(v.bw > 0 && v.bw <= 2, `${k} thin edge ≤ 2 px (${v.border})`).toBe(true);
      expect.soft(/rgba\(255, 255, 255, [\d.]+\) 0px 1px 0px 0px inset/.test(v.shadow), `${k} thin inner light sheen at the top edge (${v.shadow})`).toBe(true);
      if (k === 'bubble') expect.soft(bc[0]! > 180 && bc[1]! > 180 && bc[2]! > 180, `${k} thin light edge (${v.border})`).toBe(true);
      else expect.soft(v.bc, `${k} thin dark edge, the colour of 019's "Phóng to" edge (${got.zoomIn019!.border})`).toBe(got.zoomIn019!.bc);
    }
    for (const hv of [a!, b!, c!]) await hv.ctx.close();
  }
});
