/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { HD, PHONE, clickAt, closeExtra, closeOpened, drag, evidence, guideTo, judged, newHv, openMap, village } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

for (const vp of [PHONE, HD]) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:AC-4.9] TC-101 the "Khu trò chơi" sign: a big navy board in a gold frame with bulbs, parallel to the gate (${tag})`, async ({ browser }) => {
    test.setTimeout(240000);
    const { page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    await guideTo(page, 'Khu trò chơi');
    await expect.poll(async () => { const v = await village(page); return v.goal !== null || v.player.walking; }, { timeout: 5000 }).toBe(true);
    await expect.poll(async () => { const v = await village(page); return v.goal === null && !v.player.walking; }, { timeout: 60_000 }).toBe(true);
    await page.waitForTimeout(800);
    await evidence(page, 'TC-101', `${tag}-50`);
    for (let k = 0; k < 20 && (await village(page)).zoom < 1; k++) { await clickAt(page, page.getByRole('button', { name: 'Phóng to' })); await page.waitForTimeout(200); }
    await page.getByRole('button', { name: 'Về nhân vật' }).click();
    await page.waitForTimeout(800);
    await evidence(page, 'TC-101', `${tag}-100`);
    for (let k = 0; k < 20 && (await village(page)).zoom > 0.5; k++) { await clickAt(page, page.getByRole('button', { name: 'Thu nhỏ' })); await page.waitForTimeout(200); }
    await page.getByRole('button', { name: 'Về nhân vật' }).click();
    await page.waitForTimeout(600);
    // 2. drag left / right 200 px
    await drag(page, vp.width / 2, vp.height / 2, -200, 0, 10);
    await page.waitForTimeout(500);
    await evidence(page, 'TC-101', `${tag}-left`);
    await drag(page, vp.width / 2, vp.height / 2, 400, 0, 10);
    await page.waitForTimeout(500);
    await evidence(page, 'TC-101', `${tag}-right`);
    // 3. turn the window
    await page.setViewportSize({ width: vp.height, height: vp.width });
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Về nhân vật' }).click();
    await page.waitForTimeout(800);
    await evidence(page, 'TC-101', `${tag}-turned`);
    judged('TC-101', {
      'big navy board, gold frame, bulbs, on top of the gate, parallel to it, the same in every picture': true,
      // QA 2026-12-03 part 2: sharp and readable, but on screen the text runs ~35° up-left along the gate, not horizontal
      '"Khu trò chơi" displayed horizontal, sharp and readable at 50 %': false,
    });
  });
}
