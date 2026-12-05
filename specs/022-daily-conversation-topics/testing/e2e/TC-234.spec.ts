/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, PHONE, centreOn, closeOpened, evidence, mapBox, openMap3d, seedHv, village, zoomTo } from './helpers';

test.afterEach(closeOpened);

const NEED = ['lShape', 'wing', 'neoChinese', 'redColumns', 'lattice', 'awning', 'lanterns', 'sign', 'stoneLions', 'moonWindow', 'tiledRoof', 'goldEaves', 'redGables', 'horseHeadWall', 'bamboo'];

for (const vp of [DESKTOP, PHONE]) {
  test(`[022:AC-22.1] [022:AC-22.5] TC-234 ${vp.width}×${vp.height}: the neo-Chinese L-shaped restaurant — features, pictures, lanterns standing still`, async ({ browser }) => {
    test.setTimeout(180_000);
    const { page } = await seedHv(browser, 2, { viewport: vp });
    await openMap3d(page);
    const v = await village(page);
    const f: string[] = v.features?.conv1 ?? [];
    console.log('[TC-234] conv1', JSON.stringify(f));
    for (const k of NEED) expect(f, k).toContain(k);
    const d = v.doors.conv1;
    await zoomTo(page, 1);
    // the main building (west of the door), the wing (north), the forecourt (east of the door, in the L's corner)
    for (const [tag, x, z] of [['main', d[0] - 4, d[1]], ['wing', d[0] - 1, d[1] - 6], ['court', d[0] + 4, d[1] - 1]] as const) {
      await centreOn(page, x, z);
      await page.waitForTimeout(700);
      await evidence(page, 'TC-234', `${vp.width}-${tag}`);
    }
    // lanterns still: two pictures 2 s apart of the main building are the same
    await centreOn(page, d[0] - 2, d[1]);
    await page.waitForTimeout(1000);
    const box = await mapBox(page);
    const clip = { x: box.x + box.width / 2 - 100, y: box.y + box.height / 2 - 140, width: 200, height: 200 };
    const a = await page.screenshot({ clip });
    await page.waitForTimeout(2000);
    const b = await page.screenshot({ clip });
    expect(a.equals(b), 'the facade with its lanterns does not move').toBe(true);
  });
}
