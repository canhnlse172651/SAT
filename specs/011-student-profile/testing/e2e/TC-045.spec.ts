// "Xoay trái" / "Xoay phải" and dragging turn the preview; ≥ 30 fps; still (but turnable) under reduced motion.
import { expect, test } from '@playwright/test';
import { PHONE, closeExtra, closeOpened, evidence, newHv, wardrobe } from './helpers';
import { body, closeBtn, openDialog, preview, previewImg, saveFigure } from './figure-helpers';

test.afterEach(async () => {
  await closeOpened();
  await closeExtra();
});

test('[011:AC-16.6] [011:NFR-9] [011:NFR-10] TC-045 turning the preview by buttons and drag; fps; reduced motion', async ({ browser }) => {
  test.setTimeout(150_000);
  const { page } = await newHv(browser, { viewport: PHONE });
  await saveFigure(page, body('female'));
  const rot = async () => Number(await preview(page).getAttribute('data-rotation'));
  const turnAll = async (run: string) => {
    // 1. Xoay phải × 3, Xoay trái × 1
    const r0 = await rot();
    const seq: number[] = [];
    for (const b of ['Xoay phải', 'Xoay phải', 'Xoay phải', 'Xoay trái']) {
      await wardrobe(page).getByRole('button', { name: b }).click();
      seq.push(await rot());
    }
    const d = (a: number, b: number) => ((b - a + 540) % 360) - 180;
    expect([d(r0, seq[0]!), d(seq[0]!, seq[1]!), d(seq[1]!, seq[2]!), d(seq[2]!, seq[3]!)], `${run}: each turn ±45° in its direction`).toEqual([45, 45, 45, -45]);
    // 2. drag right, then left
    const box = (await previewImg(page).boundingBox())!;
    const y = box.y + box.height / 2;
    const a = await rot();
    await page.mouse.move(box.x + box.width * 0.3, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.6, y, { steps: 10 });
    await page.mouse.up();
    const b = await rot();
    await page.mouse.move(box.x + box.width * 0.6, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.3, y, { steps: 10 });
    await page.mouse.up();
    const c = await rot();
    console.log(`[TC-045] ${run}: buttons ${seq}, drag ${a} → ${b} → ${c}`);
    expect(d(a, b), `${run}: drag right turns one way`).toBeGreaterThan(20);
    expect(d(b, c), `${run}: drag left turns back`).toBeLessThan(-20);
  };
  // lần một
  await openDialog(page);
  await expect(preview(page)).toHaveAttribute('data-animate', 'true');
  await turnAll('lần một');
  // 3. data-fps after 5 s of the idle loop
  await page.waitForTimeout(5000);
  const fps = Number(await preview(page).getAttribute('data-fps'));
  console.log('[TC-045] data-fps', fps);
  expect(fps, 'median fps ≥ 30').toBeGreaterThanOrEqual(30);
  await evidence(page, 'TC-045', 1);
  // 4. reduced motion, reopen, repeat 1 – 2
  await closeBtn(page).click();
  await expect(wardrobe(page)).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openDialog(page, false);
  await expect(preview(page)).toHaveAttribute('data-animate', 'false');
  await turnAll('giảm chuyển động');
  await expect(preview(page)).toHaveAttribute('data-animate', 'false');
  await evidence(page, 'TC-045', 2);
});
