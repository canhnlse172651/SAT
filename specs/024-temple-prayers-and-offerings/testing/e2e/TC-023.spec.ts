import { expect, test } from '@playwright/test';
import { HD, POINTS, closeOpened, evidence, near, newHv, openTemple, toScreen, waitYou, veilSpan, watchVeil } from './helpers';

test.afterEach(closeOpened);

for (const [what, p, y] of [
  ['the steps', { x: -1.25, z: -3.6 }, 0.35],
  ['the door', { x: 0, z: -5.75 }, 0.9], // the lower half of the round door (centre z −5.75, y 1.48)
] as const)
  test(`[024:AC-4.3] TC-023 tapping ${what} of the hall enters "Chánh điện" like "Vào chánh điện"`, async ({ browser }) => {
    test.setTimeout(90_000);
    const { page } = await newHv(browser, { viewport: HD });
    await openTemple(page);
    await page.waitForTimeout(1000);
    await watchVeil(page);
    // 1. Chạm bậc thềm / cửa chánh điện (where it is drawn on the screen)
    const q = await toScreen(page, p, y);
    await page.mouse.click(q.x, q.y);
    await page.waitForTimeout(300);
    await evidence(page, 'TC-023', `${what === 'the steps' ? 'steps' : 'door'}-1`);
    await waitYou(page, (s) => s.area === 'hall' && near(s.you, POINTS.hallIn, 0.3), 25_000);
    await expect(page.locator('.temple-bar__area')).toHaveText('Chánh điện');
    await page.waitForTimeout(1200);
    const v = await veilSpan(page);
    expect(v.max).toBeGreaterThan(0.3);
    expect(v.span).toBeLessThanOrEqual(1000);
    await evidence(page, 'TC-023', `${what === 'the steps' ? 'steps' : 'door'}-2`);
  });
