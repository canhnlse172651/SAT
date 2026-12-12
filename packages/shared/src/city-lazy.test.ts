import { describe, expect, it, vi } from 'vitest';

/**
 * V26-99 (019 NFR-1, perf 2026-12-10): opening S26 evaluates `@sat/shared` on the page's main thread; the town's decoration
 * plan, its furniture and the walk surface's obstacles are built only when first read — in the town worker, the API's city
 * hub or a test — never while the module loads.
 */
describe('city plans are built on first use, not on import', () => {
  it('[019:NFR-1] importing the city module builds no town plan; reading one builds it once', async () => {
    vi.resetModules();
    const city = await import('./city.js');
    expect(city.cityPlansBuilt()).toEqual({ decor: false, furniture: false, blockers: false });
    const trees = city.TOWN_DECOR.trees;
    expect(trees.length).toBeGreaterThan(24);
    expect(city.cityPlansBuilt()).toEqual({ decor: true, furniture: false, blockers: false });
    expect(city.TOWN_DECOR.trees).toBe(trees);
    const furniture = city.allFurniture();
    expect(furniture).toBe(city.allFurniture());
    const blockers = city.cityBlockers();
    expect(blockers).toBe(city.cityBlockers());
    expect(city.cityPlansBuilt()).toEqual({ decor: true, furniture: true, blockers: true });
  });

  it("[019:AC-19.2] the farm lake's obstacle strips cover its water and keep off its shore", async () => {
    const city = await import('./city.js');
    const strips = city
      .cityBlockers()
      .filter(
        (b): b is Extract<typeof b, { kind: 'rect' }> =>
          b.kind === 'rect' &&
          Math.abs(b.z1 - b.z0 - 0.3) < 1e-9 &&
          b.x0 > city.LAKE_SHORE.x0 - 1 &&
          b.z0 > city.LAKE_SHORE.z0 - 1,
      );
    expect(strips.length).toBeGreaterThan(100);
    const covered = (x: number, z: number) =>
      strips.some((s) => x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1);
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      const w = city.farmLakeShore(a, -0.1);
      expect(covered(w.x, w.z), `water ${a.toFixed(2)}`).toBe(true);
      const d = city.farmLakeShore(a, 0.45);
      expect(covered(d.x, d.z), `shore ${a.toFixed(2)}`).toBe(false);
    }
  });
});
