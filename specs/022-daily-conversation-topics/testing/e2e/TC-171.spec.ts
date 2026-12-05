/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { centreOn, closeOpened, evidence, openMap3d, seedHv, village, zoomTo } from './helpers';

test.afterEach(closeOpened);

const PLACES = ['conv1', 'conv2', 'conv3', 'conv4', 'conv5', 'conv6', 'conv7', 'airport', 'station'];

for (const vp of [{ width: 360, height: 640 }, { width: 430, height: 932 }, { width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
  test(`[022:NFR-17] TC-171 ${vp.width}×${vp.height}: at 50 % each topic place shows ≥ 2 features ≥ 12 px; list names = name + label`, async ({ browser }) => {
    test.setTimeout(300_000);
    const { page } = await seedHv(browser, 2, { viewport: vp });
    await openMap3d(page);
    const bad: string[] = [];
    // 1. zoom 50 %, each building in the middle
    for (const id of PLACES) {
      await zoomTo(page, 0.5);
      const d = (await village(page)).doors[id];
      await centreOn(page, id === 'conv1' ? d[0] - 3 : d[0], id === 'conv1' ? d[1] : d[1] - 3);
      await page.waitForTimeout(500);
      const fb = (await village(page)).featureBoxes?.[id] ?? {};
      const big = Object.entries(fb).filter(([k, s]) => k !== 'building' && (s as number) >= 12);
      if (big.length < 2) bad.push(`${id}: ${JSON.stringify(fb)}`);
      if (vp.width === 360) await evidence(page, 'TC-171', `${id}-360`);
    }
    // 2. zoom 0 % at 360×640: runway and tracks ≥ 40 px
    if (vp.width === 360) {
      await zoomTo(page, 0);
      await page.waitForTimeout(800);
      const v = await village(page);
      console.log('[TC-171] runwayPx', v.runwayPx, 'tracksPx', v.tracksPx);
      if (v.runwayPx < 40) bad.push(`runway ${v.runwayPx}px`);
      if (v.tracksPx < 40) bad.push(`tracks ${v.tracksPx}px`);
      await evidence(page, 'TC-171', 'zoom0-360');
    }
    // 3. the equivalent list: name + progress label
    for (const id of PLACES) {
      const el = page.locator(`.village-label[data-item="${id}"]`);
      const name = (await el.locator('.village-label__name').innerText()).trim();
      const count = (await el.locator('.village-label__count').innerText()).trim();
      const label = (await el.getAttribute('aria-label')) ?? '';
      if (!label.includes(name) || !label.includes(count)) bad.push(`${id}: "${label}" vs "${name}" + "${count}"`);
    }
    console.log('[TC-171]', vp.width, JSON.stringify(bad));
    expect(bad).toEqual([]);
  });
}
