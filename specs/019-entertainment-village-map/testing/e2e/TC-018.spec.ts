import { type Page, expect, test } from '@playwright/test';
import { HD, PHONE, closeOpened, drag, evidence, newHv, openMap, village } from './helpers';

test.afterEach(closeOpened);

/** Drags the map in steps of `step` px towards (sx, sy) for `total` px, returns the targets read after each drag. */
async function dragMany(page: Page, sx: number, sy: number, total: number) {
  const step = Math.min(280, Math.round(Math.min(page.viewportSize()!.width, page.viewportSize()!.height) * 0.7));
  const vp = page.viewportSize()!;
  const out: [number, number][] = [];
  for (let done = 0; done < total; done += step) {
    await drag(page, vp.width / 2 - (sx * step) / 2, vp.height / 2 - (sy * step) / 2, sx * step, sy * step, 8);
    const t = (await village(page)).target;
    const last = out.at(-1);
    out.push(t);
    if (last && last[0] === t[0] && last[1] === t[1] && done > total / 2) break;
  }
  return out;
}

test('[019:AC-5.1] TC-018 panning stops at the forest edge on every side', async ({ browser }) => {
  test.setTimeout(420_000);
  for (const vp of [PHONE, HD]) {
    const { ctx, page } = await newHv(browser, { viewport: vp });
    await openMap(page);
    const v0 = await village(page);
    const [x0, x1, z0, z1] = v0.map as number[];
    const inside = (t: [number, number]) => t[0] >= x0! - 0.05 && t[0] <= x1! + 0.05 && t[1] >= z0! - 0.05 && t[1] <= z1! + 0.05;
    // 1. 4 000 px to the left, then 4 000 px up
    const left = await dragMany(page, -1, 0, 4000);
    const up = await dragMany(page, 0, -1, 4000);
    for (const t of [...left, ...up]) expect(inside(t), `${vp.width}: ${t}`).toBe(true);
    const a = (await village(page)).target as [number, number];
    // 2. back to the right and down until the map moves no more
    const right = await dragMany(page, 1, 0, 8000);
    const down = await dragMany(page, 0, 1, 8000);
    for (const t of [...right, ...down]) expect(inside(t), `${vp.width}: ${t}`).toBe(true);
    const b = (await village(page)).target as [number, number];
    console.log(`[TC-018] ${vp.width}: map ${v0.map} after left+up ${a} after right+down ${b}`);
    // the meadow by the forest edge reaches the middle of the map part on all four sides
    const xs = [a[0], b[0]].sort((p, q) => p - q);
    const zs = [a[1], b[1]].sort((p, q) => p - q);
    expect(Math.abs(xs[0]! - x0!), 'west edge').toBeLessThan(0.5);
    expect(Math.abs(xs[1]! - x1!), 'east edge').toBeLessThan(0.5);
    expect(Math.abs(zs[0]! - z0!), 'north edge').toBeLessThan(0.5);
    expect(Math.abs(zs[1]! - z1!), 'south edge').toBeLessThan(0.5);
    await evidence(page, 'TC-018', `${vp.width}-edge`);
    // 3. the smallest zoom: the map does not move
    const zout = page.getByRole('button', { name: 'Thu nhỏ' });
    for (let k = 0; k < 60 && (await zout.isEnabled()); k++) await zout.click();
    await page.waitForTimeout(400);
    const c = (await village(page)).target as [number, number];
    await drag(page, vp.width / 2, vp.height / 2, -250, 0);
    await drag(page, vp.width / 2, vp.height / 2, 0, -250);
    const d = (await village(page)).target as [number, number];
    expect(Math.hypot(c[0] - d[0], c[1] - d[1]), 'no pan at zoom 0').toBeLessThan(0.05);
    await evidence(page, 'TC-018', `${vp.width}-zoom0`);
    await ctx.close();
  }
});
