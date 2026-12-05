// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { TOKENS } from './palette-tokens';
import { type TownJob, buildBuffers, buildStatic, jobKey } from './scene-build';
import { townArea } from './town-prefetch';
import { VILLAGE_ITEMS } from './village-items';

// V26-99 round 2: the static map is built without a DOM (in the S26 worker) and handed over as transferable arrays
const job: TownJob = {
  colours: Object.fromEntries(Object.keys(TOKENS).map((k) => [k, [0.5, 0.4, 0.3]])),
  area: townArea(),
  items: VILLAGE_ITEMS.map((i) => i.id),
  font: 'sans-serif',
  hanFont: 'sans-serif',
};

describe('static S26 map built off the main thread (V26-99 round 2)', () => {
  const recorded: unknown[] = [];
  const build = buildStatic(job, { atlas: (rec) => recorded.push(rec) });

  it('builds every building with its tap geometry, the merged classes and the walk grid', () => {
    expect(build.items.map((i) => i.id)).toEqual(job.items);
    for (const it of build.items) {
      expect(build.nodes[it.node]?.userData['id']).toBe(it.id);
      expect(it.pick.length).toBeGreaterThan(0);
      expect(it.box).not.toBeNull();
    }
    expect(build.merged.length).toBeGreaterThan(0);
    expect(build.merged.every((m) => m.material.startsWith('vc:'))).toBe(true);
    expect(build.town.length).toBeGreaterThan(0);
    expect(build.walk.ok.length).toBe(build.walk.n * build.walk.n);
    for (const a of build.animated) expect(build.nodes[a.node]).toBeDefined();
  });

  it('records the signs (sent early to the page) and every buffer once, so all can be transferred', () => {
    expect(recorded).toHaveLength(1);
    expect(build.atlas.length).toBeGreaterThan(0);
    expect(build.atlas.some((ops) => ops.some((op) => op[0] === 'fillText'))).toBe(true);
    const buffers = buildBuffers(build);
    expect(new Set(buffers).size).toBe(buffers.length);
    const copy = structuredClone(build, { transfer: buffers });
    expect(copy.nodes.length).toBe(build.nodes.length);
  });

  it('keys the cache by the job', () => {
    expect(jobKey(job)).toBe(jobKey({ ...job }));
    expect(jobKey({ ...job, font: 'serif' })).not.toBe(jobKey(job));
  });
});
