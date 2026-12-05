/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { QUIZ, RUNNER, closeExtra, closeOpened, evidence, newHv, setBalance, voc30 } from './helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

const SIZES = [
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
];

for (const vp of SIZES) {
  const tag = `${vp.width}x${vp.height}`;
  test(`[019:NFR-5] TC-059 S27 layout: figure and panel side by side when wide, figure on top when narrow (${tag})`, async ({ browser }) => {
    test.setTimeout(180000);
    const { page } = await newHv(browser, { viewport: vp });
    await voc30(page);
    await setBalance(page, 100);
    for (const path of [RUNNER, QUIZ]) {
      await page.goto(path);
      const stage = page.locator('.lobby__stage');
      const panel = page.locator('.lobby__panel');
      await expect(panel).toBeVisible({ timeout: 30_000 });
      await expect(page.getByRole('button', { name: 'Vào chơi' })).toBeVisible();
      await page.waitForTimeout(800);
      const s = (await stage.boundingBox())!;
      const p = (await panel.boundingBox())!;
      const play = (await page.getByRole('button', { name: 'Vào chơi' }).boundingBox())!;
      const scrollY = await page.evaluate(() => scrollY);
      console.log(`[TC-059] ${tag} ${path}: stage ${JSON.stringify(s)} panel ${JSON.stringify(p)} play ${JSON.stringify(play)}`);
      if (vp.width >= 1024) {
        const sw = s.width / vp.width;
        const pw = p.width / vp.width;
        expect(sw, `${path}: figure 40 – 60 % wide`).toBeGreaterThanOrEqual(0.4);
        expect(sw).toBeLessThanOrEqual(0.6);
        expect(pw, `${path}: panel 40 – 60 % wide`).toBeGreaterThanOrEqual(0.4);
        expect(pw).toBeLessThanOrEqual(0.6);
        expect(sw + pw, `${path}: together ≥ 90 %`).toBeGreaterThanOrEqual(0.9);
      } else {
        const sh = s.height / vp.height;
        expect(sh, `${path}: figure 30 – 50 % of the height`).toBeGreaterThanOrEqual(0.3);
        expect(sh).toBeLessThanOrEqual(0.5);
      }
      if (tag === '360x640' || tag === '1280x720') {
        expect(scrollY).toBe(0);
        expect(play.y + play.height, `${path}: "Vào chơi" seen without scrolling`).toBeLessThanOrEqual(vp.height);
        expect(play.y).toBeGreaterThanOrEqual(0);
      }
      await evidence(page, 'TC-059', `${tag}-${path.split('/').pop()}`);
    }
  });
}
