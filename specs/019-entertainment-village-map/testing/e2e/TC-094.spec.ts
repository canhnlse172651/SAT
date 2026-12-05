/* eslint-disable @typescript-eslint/no-explicit-any */
import { type Page, expect, test } from '@playwright/test';
import { HD, clickAt, closeExtra, closeOpened, drag, evidence, guideButton, newHv, openMap, plainBackdrop, shotContrast } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const BTNS = ['[aria-label="Phóng to"]', '[aria-label="Thu nhỏ"]', '[aria-label="Về nhân vật"]', '.village-zoom__guide'];
const rect = (page: Page, sel: string) =>
  page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((r) => r.w > 0 && r.h > 0), sel);

async function measure(page: Page, scene: string) {
  const btn = guideButton(page);
  // 1. hover → the tooltip, then the open menu
  const gb = (await btn.boundingBox())!;
  await page.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2);
  await page.waitForTimeout(900);
  const tips = (await rect(page, '.village-zoom__tip')).filter(Boolean);
  const tipShown = await page.locator('.village-zoom__tip').evaluate((e) => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && Number(s.opacity) > 0.5; });
  let shot = await page.screenshot();
  await evidence(page, 'TC-094', `${scene}-hover`);
  const tipRatios = tips.length && tipShown ? await shotContrast(page, shot, tips) : [];
  // the round buttons, measured with the menu closed (the tooltip only over 'Chỉ đường')
  const rings0: any[] = [];
  const icons0: any[] = [];
  for (const s of BTNS) {
    icons0.push(...(await rect(page, `${s} > svg`)));
    rings0.push(...(await rect(page, s)).map((r) => ({ ...r, ring: true })));
  }
  const ringRatios = await shotContrast(page, shot, rings0);
  const iconRatios = await shotContrast(page, shot, icons0);
  await clickAt(page, btn);
  await expect(page.locator('#village-guide-menu')).toBeVisible();
  await page.mouse.move(5, 5);
  await page.waitForTimeout(600);
  shot = await page.screenshot();
  await evidence(page, 'TC-094', `${scene}-menu`);
  const names = await rect(page, '#village-guide-menu .village-guide__name');
  const textRatios = await shotContrast(page, shot, names);
  await clickAt(page, btn);
  await expect(page.locator('#village-guide-menu')).toBeHidden();
  const f = (a: number[]) => a.map((v) => v.toFixed(2)).join(' ');
  console.log(`[TC-094] ${scene}: tooltip(${tips.length}) ${f(tipRatios)} | text ${f(textRatios)} | icons ${f(iconRatios)} | edges ${f(ringRatios)}`);
  return { tips: tipShown ? tips : [], tipRatios, textRatios, iconRatios, ringRatios };
}

test('[019:AC-16.2] TC-094 text ≥ 4.5:1, icons and edges of the round buttons ≥ 3:1 on any background', async ({ browser }) => {
  test.setTimeout(300000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  const results: Record<string, any> = {};
  // three map scenes behind the button column: the view as it opens, then dragged twice
  results.map1 = await measure(page, 'map1');
  await drag(page, 700, 400, -260, 120, 12);
  await page.waitForTimeout(600);
  results.map2 = await measure(page, 'map2');
  await drag(page, 700, 400, 380, -300, 12);
  await page.waitForTimeout(600);
  results.map3 = await measure(page, 'map3');
  await plainBackdrop(page, '#000000');
  results.black = await measure(page, 'black');
  await plainBackdrop(page, '#ffffff');
  results.white = await measure(page, 'white');
  await plainBackdrop(page, null);
  for (const [scene, r] of Object.entries(results)) {
    expect(r.tips.length, `${scene}: the "Chỉ đường" tooltip shows on hover`).toBeGreaterThan(0);
    for (const v of r.tipRatios) expect(v, `${scene}: tooltip text`).toBeGreaterThanOrEqual(4.5);
    for (const v of r.textRatios) expect(v, `${scene}: menu text`).toBeGreaterThanOrEqual(4.5);
    for (const v of r.iconRatios) expect(v, `${scene}: button icon`).toBeGreaterThanOrEqual(3);
    for (const v of r.ringRatios) expect(v, `${scene}: button edge`).toBeGreaterThanOrEqual(3);
  }
});
