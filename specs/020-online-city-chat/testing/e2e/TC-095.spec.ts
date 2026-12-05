import { expect, test } from '@playwright/test';
import { HD, channelIcon, channelTab, chatIcon, chatTab, city, closeOpened, evidence, foldButton, onlineButton, openCity, optionsButton, startChat } from './helpers';

test.afterEach(closeOpened);

const bg = (loc: import('@playwright/test').Locator) =>
  loc.first().evaluate((el) => {
    const c = getComputedStyle(el);
    const v = (c.backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
    return { rgb: v.slice(0, 3), a: v.length === 4 ? v[3]! : 1, filter: c.backdropFilter };
  });

test('[020:AC-12.6] TC-095 in 2D the chat frames have the same dark look and layout as 3D, ≥ 0,95 opaque, no blur; the round chat buttons are opaque like 2D\'s other buttons', async ({ browser }) => {
  test.setTimeout(240_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích'], [{ viewport: HD, noWebGL: true }, { viewport: HD }]);
  await openCity(a!.page);
  await openCity(b!.page);
  await expect(a!.page.locator('.city-layer')).toHaveAttribute('data-mode', '2d');
  await startChat(a!, b!);
  const frames: Record<string, Awaited<ReturnType<typeof bg>>> = {};
  frames.panelChat = await bg(a!.page.locator('section.city-panel'));
  await expect(a!.page.locator('#city-tabpanel-chat')).toBeVisible();
  await channelTab(a!.page).click();
  frames.panelChannel = await bg(a!.page.locator('section.city-panel'));
  await optionsButton(a!.page).click();
  frames.menu = await bg(a!.page.locator('.city-menu'));
  await a!.page.keyboard.press('Escape');
  await evidence(a!.page, 'TC-095', 1);
  await foldButton(a!.page).click();
  await onlineButton(a!.page).click();
  frames.players = await bg(a!.page.locator('.overlay__panel.city-players'));
  await a!.page.getByRole('dialog', { name: 'Người chơi online' }).locator('[data-player]').first().getByRole('button', { name: 'Chặn', exact: true }).count();
  await a!.page.keyboard.press('Escape');
  console.log('TC-095', JSON.stringify(frames));
  for (const [k, f] of Object.entries(frames)) {
    expect(f.a, `${k} opacity`).toBeGreaterThanOrEqual(0.95);
    expect(Math.max(...f.rgb), `${k} dark`).toBeLessThan(60);
    expect(f.filter === 'none' || f.filter === '', `${k} no blur (${f.filter})`).toBe(true);
  }
  // 3. round chat buttons opaque
  for (const loc of [channelIcon(a!.page), chatIcon(a!.page)]) {
    const f = await bg(loc);
    expect(f.a, 'round button opaque').toBeGreaterThanOrEqual(0.95);
  }
  await evidence(a!.page, 'TC-095', 2);
  void chatTab;
});
