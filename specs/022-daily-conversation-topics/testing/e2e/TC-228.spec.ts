import { expect, test } from '@playwright/test';
import { anchors, closeOpened, evidence, newHv, openTopic } from './helpers';

test.afterEach(closeOpened);

for (const topic of ['khach-san', 'ga-tau-san-bay', 'san-bay'])
  test(`[022:NFR-12] TC-228 ${topic} at 1920 × 1080, DPR 2: ≤ 2.4 M drawn pixels; the chibi starts walking ≤ 150 ms after a tap`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { page } = await newHv(browser, { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
    // 1. Open S31.
    await openTopic(page, topic);
    await page.waitForTimeout(2000);
    // 2. The canvas drawing buffer.
    const px = await page.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>('.story-stage canvas')!;
      return { w: c.width, h: c.height };
    });
    console.log(topic, 'buffer', px.w, 'x', px.h, '=', px.w * px.h);
    expect(px.w * px.h).toBeLessThanOrEqual(2_400_000);
    // 3. Tap the floor, measure until the chibi starts to move (its "Bạn" label follows it every frame).
    const box = (await page.locator('.story-stage').boundingBox())!;
    const you = (await anchors(page)).you;
    const target = { x: box.x + Math.min(box.width - 40, you.x + 160), y: box.y + you.y - 10 };
    const samples: number[] = [];
    for (let k = 0; k < 5; k++) {
      const tx = k % 2 === 0 ? target.x : box.x + Math.max(40, you.x - 160);
      await page.evaluate(() => {
        const w = window as unknown as { __walk: { t0: number; t1: number } };
        w.__walk = { t0: 0, t1: 0 };
        const el = document.querySelector('.story-name--you') as HTMLElement;
        let last = el.getBoundingClientRect();
        addEventListener('pointerdown', () => (w.__walk.t0 = performance.now()), { once: true, capture: true });
        const tick = () => {
          const r = el.getBoundingClientRect();
          if (w.__walk.t0 && (Math.abs(r.x - last.x) > 0.5 || Math.abs(r.y - last.y) > 0.5)) {
            w.__walk.t1 = performance.now();
            return;
          }
          last = r;
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      await page.mouse.click(tx, target.y);
      await expect.poll(() => page.evaluate(() => (window as unknown as { __walk: { t1: number } }).__walk.t1), { timeout: 5000 }).toBeGreaterThan(0);
      const ms = await page.evaluate(() => {
        const w = (window as unknown as { __walk: { t0: number; t1: number } }).__walk;
        return w.t1 - w.t0;
      });
      samples.push(Math.round(ms));
      await page.waitForTimeout(2500);
    }
    console.log(topic, 'walk start ms', samples.join(', '));
    expect(Math.max(...samples)).toBeLessThanOrEqual(150);
    await evidence(page, 'TC-228', topic);
  });
