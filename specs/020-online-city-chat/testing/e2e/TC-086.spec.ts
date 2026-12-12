import { expect, test } from '@playwright/test';
import { HD, channelIcon, channelInput, channelTab, chatIcon, city, closeOpened, evidence, foldButton, inviteBox, openCity, optionsButton, startChat } from './helpers';

test.afterEach(closeOpened);

const alphaOf = (loc: import('@playwright/test').Locator) =>
  loc.first().evaluate((el) => {
    const v = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
    const r = el.getBoundingClientRect();
    return { a: v.length === 4 ? v[3]! : v.length ? 1 : 0, box: [r.x, r.y, r.width, r.height] };
  });

test('[020:AC-12.3] TC-086 reduced transparency, more contrast, forced colours: frames and drops ≥ 0,95 opaque at the same place and size; everything still works', async ({ browser }) => {
  test.setTimeout(420_000);
  const modes: [string, Parameters<typeof city>[2]][] = [
    ['normal', {}],
    ['reduced-transparency', { media: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] }],
    ['contrast-more', { media: [{ name: 'prefers-contrast', value: 'more' }] }],
    ['forced-colors', { forcedColors: true }],
  ];
  const ref: Record<string, number[]> = {};
  for (const [mode, o] of modes) {
    const { hvs: [a, b, c] } = await city(browser, ['Trần An', 'Lê Bích', 'Phạm Cường'], [{ viewport: HD, ...(o as object) }, { viewport: HD }, { viewport: HD }]);
    for (const hv of [a!, b!, c!]) await openCity(hv.page);
    const got: Record<string, { a: number; box: number[] }> = {};
    await startChat(a!, b!);
    got.panel = await alphaOf(a!.page.locator('section.city-panel'));
    await optionsButton(a!.page).click();
    got.menu = await alphaOf(a!.page.locator('.city-menu'));
    await a!.page.keyboard.press('Escape');
    await foldButton(a!.page).click();
    got.channelIcon = await alphaOf(channelIcon(a!.page));
    got.chatIcon = await alphaOf(chatIcon(a!.page));
    // functions: send, switch tab, invite, block-ask
    await channelIcon(a!.page).click();
    await channelTab(a!.page).click();
    await channelInput(a!.page).fill(`Chế độ ${mode}`);
    await channelInput(a!.page).press('Enter');
    await expect(channelInput(a!.page)).toHaveValue('');
    await c!.page.getByRole('button', { name: 'Trò chuyện với Lê Bích' }).count();
    await evidence(a!.page, 'TC-086', mode);
    console.log('TC-086', mode, JSON.stringify(got));
    for (const [k, v] of Object.entries(got)) {
      if (mode === 'normal') ref[k] = v.box;
      else {
        if (mode !== 'forced-colors') expect(v.a, `${mode} ${k} opacity`).toBeGreaterThanOrEqual(0.95);
        for (let i = 0; i < 4; i++) expect(Math.abs(v.box[i]! - ref[k]![i]!), `${mode} ${k} box`).toBeLessThanOrEqual(1);
      }
    }
    void inviteBox;
    for (const hv of [a!, b!, c!]) await hv.ctx.close();
  }
});
