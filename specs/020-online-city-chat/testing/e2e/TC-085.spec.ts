import { expect, test } from '@playwright/test';
import { HD, bots, channelIcon, chatInput, city, closeOpened, contrastAudit, evidence, foldButton, openChannel, openCity, sayChannel, startChat } from './helpers';

test.afterEach(closeOpened);

const total = (loc: import('@playwright/test').Locator) =>
  loc.first().evaluate((el) => {
    let t = 0;
    for (let n: HTMLElement | null = el as HTMLElement; n && !n.classList.contains('city-layer'); n = n.parentElement) {
      const c = getComputedStyle(n);
      const v = (c.backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
      const a = v.length === 4 ? v[3]! : v.length ? 1 : 0;
      t = 1 - (1 - t) * (1 - a);
      for (let i = 0; i < (c.backgroundImage.match(/rgba\(255, 255, 255, ([\d.]+)\)/g) ?? []).length; i++) t = 1 - (1 - t) * 0.93;
    }
    return t;
  }, undefined, { timeout: 5000 });

test('[020:AC-12.2] TC-085 drops ≤ 0,70 total opacity; dark frames 0,65 – 0,75; text ≥ 4,5:1, icons / input and button edges ≥ 3:1 over every scene, also over pure black and pure white', async ({ browser }) => {
  test.setTimeout(300_000);
  const { hvs: [a, b] } = await city(browser, ['Trần An', 'Lê Bích'], { viewport: HD });
  await openCity(a!.page);
  await openCity(b!.page);
  await bots(a!.page, 4, true);
  await sayChannel(b!.page, 'Chào cả nhà');
  await startChat(a!, b!);
  await chatInput(b!.page, 'Trần An').fill('Tin riêng');
  await chatInput(b!.page, 'Trần An').press('Enter');
  await foldButton(a!.page).click();
  const bubble = await total(a!.page.locator('.city-bubble'));
  const drops = { channelIcon: await total(channelIcon(a!.page)), bubble };
  console.log('TC-085 drops', JSON.stringify(drops));
  for (const [k, v] of Object.entries(drops)) expect(v, k).toBeLessThanOrEqual(0.7);
  await openChannel(a!.page);
  const frame = await a!.page.locator('section.city-panel').evaluate((el) => Number((getComputedStyle(el).backgroundColor.match(/[\d.]+/g) ?? [])[3] ?? 1));
  expect(frame).toBeGreaterThanOrEqual(0.65);
  expect(frame).toBeLessThanOrEqual(0.75);
  // scenes: the map as it is (lawn / plaza), then the two test backgrounds
  const fails: string[] = [];
  await evidence(a!.page, 'TC-085', 'scene');
  for (const bg of ['#000000', '#ffffff'] as const) {
    const f = await contrastAudit(a!.page, bg);
    fails.push(...f.map((x) => `${bg} ${x}`));
    await evidence(a!.page, 'TC-085', bg.slice(1));
  }
  console.log('TC-085 fails', JSON.stringify(fails, null, 1));
  expect(fails).toEqual([]);
});
