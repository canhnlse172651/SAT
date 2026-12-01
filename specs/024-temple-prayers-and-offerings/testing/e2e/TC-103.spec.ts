import { expect, test } from '@playwright/test';
import { COURT, HD, closeOpened, evidence, newHv, openTemple, panelMessage, pixelDiff, sitOn, tapWorld, temple, watchVeil, veilSpan, waitYou } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-15.4] TC-103 prefers-reduced-motion: the chibi is placed at once, the area changes without dimming, no bow animation ("Bạn đã lạy Phật."), smoke / lanterns / trees / bamboo still', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: HD, reducedMotion: true });
  // 1. Mở S32, chạm một điểm
  await openTemple(page);
  await page.waitForTimeout(1500);
  const court1 = await page.screenshot();
  await page.waitForTimeout(2000);
  const court2 = await page.screenshot();
  const courtStill = await pixelDiff(page, court1, court2, 8);
  const target = { x: COURT.x0 + 4, z: 2 };
  // the chibi's positions every frame after the tap
  await page.evaluate(() => {
    const w = window as unknown as { __you: string[] };
    w.__you = [];
    const h = document.querySelector('.temple-stage__host');
    const step = () => {
      const v = h?.getAttribute('data-you');
      if (v && v !== w.__you[w.__you.length - 1]) w.__you.push(v);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  await tapWorld(page, target);
  await page.waitForTimeout(1500);
  const path = await page.evaluate(() => (window as unknown as { __you: string[] }).__you);
  const end = (await temple(page)).you!;
  await evidence(page, 'TC-103', 1);
  // 2. "Vào chánh điện"
  await watchVeil(page);
  await page.getByRole('button', { name: 'Vào chánh điện' }).click();
  await waitYou(page, (s) => s.area === 'hall', 10_000);
  await page.waitForTimeout(800);
  const veil = await veilSpan(page);
  await page.waitForTimeout(1000);
  const hall1 = await page.screenshot();
  await page.waitForTimeout(2000);
  const hall2 = await page.screenshot();
  const hallStill = await pixelDiff(page, hall1, hall2, 8);
  await evidence(page, 'TC-103', 2);
  // 3. Ngồi, "Lạy Phật"
  await sitOn(page, 9);
  await page.getByRole('button', { name: 'Lạy Phật' }).click();
  await expect(panelMessage(page)).toHaveText('Bạn đã lạy Phật.');
  // the scene (above the panel, whose message line changed) for 3 s after the click
  const stage = { x: 0, y: 70, width: 1280, height: 500 };
  const first = await page.screenshot({ clip: stage });
  let bowMax = 0;
  for (let i = 0; i < 15; i++) {
    bowMax = Math.max(bowMax, (await pixelDiff(page, first, await page.screenshot({ clip: stage }), 8)).diff);
    await page.waitForTimeout(150);
  }
  await evidence(page, 'TC-103', 3);
  // every function usable: the prayer box opens
  await page.getByRole('button', { name: 'Cầu nguyện', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Cầu nguyện' })).toBeVisible();
  console.log(JSON.stringify({ courtStill, path: path.length, end, veil, hallStill, bowMax }));
  expect(Math.hypot(end.x - target.x, end.z - target.z)).toBeLessThan(0.6);
  expect(path.length, 'placed at the target at once (no walk in between)').toBeLessThanOrEqual(3);
  expect(veil.max, 'no dimming').toBeLessThanOrEqual(0.01);
  expect(courtStill.diff, 'courtyard still (smoke, lanterns, trees, bamboo)').toBe(0);
  expect(hallStill.diff, 'hall still').toBe(0);
  expect(bowMax, 'no bow animation').toBe(0);
});
