import { expect, test } from '@playwright/test';
import { inviteFromList, HD, PHONE, bots, channelTab, chatTab, city, closeOpened, evidence, inviteBox, onlineButton, openCity, optionsButton, startChat } from './helpers';

test.afterEach(closeOpened);

/** Background alpha, blur radius (px) and corner radius of an element. */
const look = (loc: import('@playwright/test').Locator) =>
  loc.first().evaluate((el) => {
    const c = getComputedStyle(el);
    const rgba = (c.backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
    const blur = (c.backdropFilter || (c as any).webkitBackdropFilter || '').match(/blur\(([\d.]+)px\)/);
    return { bg: c.backgroundColor, alpha: rgba.length === 4 ? rgba[3]! : 1, rgb: rgba.slice(0, 3), backdrop: c.backdropFilter || (c as any).webkitBackdropFilter || 'none', blur: blur ? Number(blur[1]) : null, radius: parseFloat(c.borderTopLeftRadius) };
  });

test('[020:AC-12.1] TC-084 every chat frame is dark, 65 – 75 % opaque, pre-tinted with no backdrop blur (V26-99) and corners ≥ 16 px; tabs, bubbles, input and buttons inside follow REQ-13', async ({ browser }) => {
  test.setTimeout(300_000);
  for (const vp of [HD, PHONE]) {
    const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường'], { viewport: vp });
    await openCity(a!.page);
    await openCity(b!.page);
    await openCity(c!.page);
    await bots(a!.page, 3);
    const frames: Record<string, Awaited<ReturnType<typeof look>>> = {};
    // the waiting line and the invitation box
    await inviteFromList(c!.page, a!.id);
    frames['city-float--waiting'] = await look(c!.page.locator('.city-float--waiting'));
    frames['city-invite'] = await look(a!.page.locator('.overlay__panel.city-invite'));
    await evidence(a!.page, 'TC-084', `${vp.width}-invite`);
    await inviteBox(a!.page).getByRole('button', { name: 'Từ chối' }).click();
    await a!.page.waitForTimeout(1200);
    await startChat(a!, b!);
    frames['panel (chat tab)'] = await look(a!.page.locator('section.city-panel'));
    await optionsButton(a!.page).click();
    frames['menu'] = await look(a!.page.locator('.city-menu'));
    await a!.page.keyboard.press('Escape');
    await channelTab(a!.page).click();
    frames['panel (channel tab)'] = await look(a!.page.locator('section.city-panel'));
    await evidence(a!.page, 'TC-084', `${vp.width}-panel`);
    await a!.page.getByRole('button', { name: 'Thu gọn' }).click();
    await onlineButton(a!.page).click();
    frames['city-players'] = await look(a!.page.locator('.overlay__panel.city-players'));
    await a!.page.keyboard.press('Escape');
    await a!.page.locator('.city-tag__name', { hasText: 'Phạm Cường' }).click();
    frames['city-card'] = await look(a!.page.locator('.overlay__panel.city-card'));
    await evidence(a!.page, 'TC-084', `${vp.width}-card`);
    await a!.page.keyboard.press('Escape');
    console.log('TC-084', vp.width, JSON.stringify(frames));
    for (const [name, f] of Object.entries(frames)) {
      expect(f.alpha, `${name} opacity`).toBeGreaterThanOrEqual(0.65);
      expect(f.alpha, `${name} opacity`).toBeLessThanOrEqual(0.75);
      expect(Math.max(...f.rgb), `${name} near black`).toBeLessThan(60);
      expect(f.backdrop, `${name} backdrop-filter`).toBe('none');
      if (name !== 'menu') expect(f.radius, `${name} corners`).toBeGreaterThanOrEqual(16);
    }
    // inside (REQ-13): tabs, bubbles of others, input and buttons are not light water drops (no bright translucent white fill)
    await a!.page.locator('button[data-chat-icon="chat"]').click();
    await b!.page.locator('#city-tabpanel-chat').getByRole('textbox').fill('Chào An');
    await b!.page.locator('#city-tabpanel-chat').getByRole('textbox').press('Enter');
    await expect(a!.page.locator('#city-tabpanel-chat li.city-message')).toHaveCount(1, { timeout: 5000 });
    const inner = await a!.page.locator('section.city-panel').evaluate((root) =>
      Array.from(root.querySelectorAll<HTMLElement>('[role="tab"], .city-message__text, input, textarea, button')).filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
        const c = getComputedStyle(e);
        return { cls: e.className, bg: c.backgroundColor, backdrop: c.backdropFilter || 'none' };
      }),
    );
    console.log('TC-084 inner', vp.width, JSON.stringify(inner));
    for (const e of inner) {
      expect(e.backdrop, `${e.cls} backdrop-filter`).toBe('none');
      const v = (e.bg.match(/[\d.]+/g) ?? []).map(Number);
      const drop = v.length === 4 && v[0]! > 230 && v[1]! > 230 && v[2]! > 230 && v[3]! >= 0.4 && v[3]! <= 0.75;
      expect(drop, `${e.cls} looks like a light water drop (${e.bg})`).toBe(false);
    }
    await evidence(a!.page, 'TC-084', `${vp.width}-inside`);
    await chatTab(a!.page).count();
    for (const ctx of [a!, b!, c!]) await ctx.ctx.close();
  }
});
