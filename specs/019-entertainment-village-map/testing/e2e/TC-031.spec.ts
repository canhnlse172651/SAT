import { expect, test } from '@playwright/test';
import { HD, bringIntoView, closeOpened, evidence, label, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[019:AC-7.5] TC-031 "Sắp ra mắt" opens nothing, a note shows ≥ 3 s', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: HD });
  await openMap(page);
  // the HV walks to the first "Sắp ra mắt" by a click (the chibi walks there first, then the note)
  await bringIntoView(page, 'soon1');
  // the note's life measured in the page: first frame shown → first frame gone
  await page.evaluate(() => {
    const w = window as unknown as { __note: { on?: number; off?: number } };
    w.__note = {};
    const tick = () => {
      const on = !!document.querySelector('.village-soon:not(.village-soon--figure)');
      if (on && w.__note.on === undefined) w.__note.on = performance.now();
      if (!on && w.__note.on !== undefined && w.__note.off === undefined) w.__note.off = performance.now();
      requestAnimationFrame(tick);
    };
    tick();
  });
  await label(page, 'soon1').click();
  const note = page.getByRole('status').filter({ hasText: 'Trò chơi này sắp ra mắt. Hãy quay lại sau.' });
  await expect(note).toBeVisible({ timeout: 30_000 });
  const t0 = Date.now();
  const v0 = await village(page);
  await evidence(page, 'TC-031');
  await expect(page).toHaveURL(/\/giai-tri$/);
  // note near the building
  const nb = (await note.boundingBox())!;
  const lb = (await label(page, 'soon1').boundingBox())!;
  expect(Math.hypot(nb.x + nb.width / 2 - (lb.x + lb.width / 2), nb.y - (lb.y + lb.height)), 'near the building').toBeLessThan(250);
  await expect(note).toBeHidden({ timeout: 15_000 });
  const life = await page.evaluate(() => { const n = (window as unknown as { __note: { on: number; off: number } }).__note; return n.off - n.on; });
  console.log(`[TC-031] note shown ${Math.round(life)} ms`);
  expect(life, 'note shown ≥ 3 s with no further action').toBeGreaterThanOrEqual(3000);
  void t0;
  const v1 = await village(page);
  expect(v1.target).toEqual(v0.target);
  expect(v1.zoom).toBeCloseTo(v0.zoom, 4);
});
