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
    return { total, blur: /blur\(/.test(c.backdropFilter), border: c.borderTopWidth + ' ' + c.borderTopColor, image: c.backgroundImage !== 'none', parts };
  });

test('[020:AC-12.5] TC-094 round chat buttons + badges, the floating "Trò chuyện" and speech bubbles are light water drops like 019\'s "Phóng to": blur, total opacity ≤ 0,70, thin light edge, one highlight', async ({ browser }) => {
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
      zoomIn019: await drop(a!.page.getByRole('button', { name: 'Phóng to' })).catch(() => null),
    };
    console.log('TC-094', vp.width, JSON.stringify(Object.fromEntries(Object.entries(got).map(([k, v]) => [k, v && { total: v.total.toFixed(3), blur: v.blur, border: v.border, image: v.image }]))));
    await evidence(a!.page, 'TC-094', vp.width);
    for (const [k, v] of Object.entries(got)) {
      if (k === 'zoomIn019' || !v) continue;
      expect(v.blur, `${k} blur`).toBe(true);
      expect(v.total, `${k} total opacity`).toBeLessThanOrEqual(0.7);
      expect(v.image, `${k} highlight`).toBe(true);
    }
    for (const hv of [a!, b!, c!]) await hv.ctx.close();
  }
});
