import { expect, test } from '@playwright/test';
import { DESKTOP, TEMPLE, closeOpened, evidence, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

test('[024:AC-2.2] [024:AC-2.3] TC-010 tapping "Chùa" from the plaza walks the Đường lên chùa and opens S32 in 10 – 18 s', async ({ browser }) => {
  test.setTimeout(120_000);
  const { page } = await newHv(browser, { viewport: DESKTOP });
  await openMap(page);
  // the chibi at the plaza (first opening); zoom out until the temple is in the window (zooming is not a walk)
  let v = await village(page);
  expect([v.player.x, v.player.z]).toEqual([v.spawn.x, v.spawn.z]);
  const inside = (p: [number, number]) => p[0] > 40 && p[0] < DESKTOP.width - 120 && p[1] > 90 && p[1] < DESKTOP.height - 60;
  for (let i = 0; i < 6 && !inside((await village(page)).parts.temple.hall); i++) {
    await page.getByRole('button', { name: 'Thu nhỏ' }).click();
    await page.waitForTimeout(700);
  }
  v = await village(page);
  expect(inside(v.parts.temple.hall)).toBe(true);
  await evidence(page, 'TC-010', 1);
  // 1. Chạm công trình "Chùa" (không kéo) — the main hall's roof
  const [hx, hy] = v.parts.temple.hall;
  const t0 = Date.now();
  await page.mouse.click(hx, hy);
  // 2. the walk: west along the middle street, then the Đường lên chùa through the west forest, building highlighted
  const track: { t: number; x: number; z: number; hl: string | null }[] = [];
  let shot = false;
  while (Date.now() - t0 < 30_000 && !page.url().endsWith(TEMPLE)) {
    const s = await village(page).catch(() => null);
    if (!s) break;
    track.push({ t: Date.now() - t0, x: s.player.x, z: s.player.z, hl: s.highlight });
    if (!shot && s.player.x < -45) {
      await evidence(page, 'TC-010', 2);
      shot = true;
    }
    await page.waitForTimeout(250);
  }
  await expect(page).toHaveURL(new RegExp(`${TEMPLE}$`), { timeout: 10_000 });
  const dt = (Date.now() - t0) / 1000;
  console.log(`S32 after ${dt.toFixed(1)} s; track ${track.map((p) => `${p.t}:${p.x.toFixed(1)},${p.z.toFixed(1)},${p.hl}`).join(' ')}`);
  await expect(page.locator('[data-screen="S32"]')).toBeVisible();
  // no loading screen or lobby in between
  await expect(page.locator('[data-screen="S27"]')).toHaveCount(0);
  const moving = track.filter((p) => p.x < v.spawn.x - 0.5);
  expect(moving.length).toBeGreaterThan(5);
  expect(moving.every((p) => p.hl === 'temple')).toBe(true);
  // westwards on the middle street (z ≈ 0) and the road
  expect(moving.every((p) => Math.abs(p.z) < 3)).toBe(true);
  for (let i = 1; i < moving.length; i++) expect(moving[i]!.x).toBeLessThanOrEqual(moving[i - 1]!.x + 0.05);
  expect(dt).toBeGreaterThanOrEqual(10);
  expect(dt).toBeLessThanOrEqual(18);
  await evidence(page, 'TC-010', 3);
});
