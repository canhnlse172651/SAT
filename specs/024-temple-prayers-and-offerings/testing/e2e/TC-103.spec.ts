import { expect, test } from '@playwright/test';
import { HD, POINTS, closeOpened, evidence, inHall, newHv, openTemple, panelMessage, pixelDiff, sitOn, tapWorld, temple } from './helpers';

test.afterEach(closeOpened);

// V26-101 / V26-102 (2026-12-08): S32 is only the hall (no area change); the candles and the bamboo beside the hall
// are part of the still decorations.
test('[024:AC-15.4] TC-103 prefers-reduced-motion: the chibi is placed at once, no bow animation ("Bạn đã lạy Phật."), smoke / lanterns / candles / bamboo still', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: HD, reducedMotion: true });
  // 1. Mở S32, chạm một điểm sàn
  await openTemple(page);
  await inHall(page);
  await page.waitForTimeout(1500);
  const target = { x: POINTS.hallIn.x - 6, z: 5 };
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
  // 3. Hai ảnh cách 2 giây (lư hương, đèn lồng, nến trên bàn thờ; khóm tre hai bên điện)
  const hall1 = await page.screenshot();
  await page.waitForTimeout(2000);
  const hall2 = await page.screenshot();
  const hallStill = await pixelDiff(page, hall1, hall2, 8);
  await evidence(page, 'TC-103', 2);
  // 2. Ngồi, "Lạy Phật"
  await sitOn(page, 9);
  await page.getByRole('button', { name: 'Lạy Phật' }).click();
  await expect(panelMessage(page)).toHaveText('Bạn đã lạy Phật.');
  // the scene (above the panel, whose message line changed) for 3 s after the click
  const host = (await page.locator('.temple-stage__host').boundingBox())!;
  const panel = (await page.locator('.temple-panel').boundingBox())!;
  const stage = { x: host.x, y: host.y, width: host.width, height: Math.min(host.y + host.height, panel.y) - host.y - 2 };
  const first = await page.screenshot({ clip: stage });
  let bowMax = 0;
  const poses = new Set<string>();
  for (let i = 0; i < 15; i++) {
    poses.add((await temple(page)).you!.pose);
    bowMax = Math.max(bowMax, (await pixelDiff(page, first, await page.screenshot({ clip: stage }), 8)).diff);
    await page.waitForTimeout(150);
  }
  await evidence(page, 'TC-103', 3);
  // every function usable: the prayer box opens
  await page.getByRole('button', { name: 'Cầu nguyện', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Cầu nguyện' })).toBeVisible();
  console.log(JSON.stringify({ path: path.length, end, hallStill, bowMax, poses: [...poses] }));
  expect.soft(Math.hypot(end.x - target.x, end.z - target.z)).toBeLessThan(0.6);
  expect.soft(path.length, 'placed at the target at once (no walk in between)').toBeLessThanOrEqual(3);
  expect.soft(hallStill.diff, 'hall still: smoke, lanterns, candles, bamboo beside the hall').toBe(0);
  expect.soft(bowMax, 'no bow animation').toBe(0);
  expect.soft(await page.locator('.temple-veil').count(), 'no dimming / area change').toBe(0);
  expect((await temple(page)).area).toBe('hall');
});
