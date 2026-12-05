/* eslint-disable @typescript-eslint/no-explicit-any */
import { expect, test } from '@playwright/test';
import { DESKTOP, closeOpened, evidence, guideRows, openGuide, openMap3d, seedHv, village } from './helpers';

test.afterEach(closeOpened);

test('[022:AC-24.1] TC-164 "Chỉ đường": no "Sân bay" / "Ga tàu" on top; in "Giao tiếp" rows 8 "Ga tàu" and 9 "Sân bay" with sharp 3D icons ≥ 44 px', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await seedHv(browser, 2, { viewport: DESKTOP });
  await openMap3d(page);
  await openGuide(page);
  const top = await guideRows(page);
  console.log('[TC-164] top', JSON.stringify(top));
  expect(top).toHaveLength(8);
  expect(top).not.toContain('Sân bay');
  expect(top).not.toContain('Ga tàu');
  await page.getByRole('menu', { name: 'Chỉ đường' }).getByRole('menuitem', { name: 'Giao tiếp' }).click();
  const sub = page.getByRole('menu', { name: 'Giao tiếp' });
  await expect(sub).toBeVisible();
  const rows = await guideRows(page, 'Giao tiếp');
  console.log('[TC-164] group', JSON.stringify(rows));
  expect(rows).toHaveLength(9);
  expect(rows[7]).toBe('Ga tàu');
  expect(rows[8]).toBe('Sân bay');
  await page.waitForTimeout(1500);
  for (const id of ['station', 'airport']) {
    const icon = sub.locator(`[data-dest="${id}"] img.village-guide__icon`);
    await expect(icon, `${id} icon drawn`).toHaveCount(1);
    const m = await icon.evaluate((e: HTMLImageElement) => ({ w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height, nw: e.naturalWidth, dpr: devicePixelRatio }));
    console.log('[TC-164]', id, JSON.stringify(m));
    expect(m.w).toBeGreaterThanOrEqual(44);
    expect(m.h).toBeGreaterThanOrEqual(44);
    expect(m.nw, '≥ 2 × device pixels').toBeGreaterThanOrEqual(2 * m.w * m.dpr - 1);
  }
  const v = await village(page);
  console.log('[TC-164] iconSpan', JSON.stringify(v.iconSpan));
  expect(v.iconSpan.station).toBeGreaterThanOrEqual(0.8);
  expect(v.iconSpan.airport).toBeGreaterThanOrEqual(0.8);
  await evidence(page, 'TC-164', 1);
});
