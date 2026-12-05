import { drawableOf } from '@sat/shared';
import { Box3, Mesh, type Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { buildFigure, createFigureCache, disposeTree, readChibiPalette, toonRamp } from './figure';

const meshes = (root: Object3D) => {
  const out: Mesh[] = [];
  root.traverse((o) => {
    if (o instanceof Mesh) out.push(o);
  });
  return out;
};
const vertices = (root: Object3D) =>
  meshes(root).reduce((n, m) => n + m.geometry.getAttribute('position').count, 0);
const box = (root: Object3D) => {
  root.updateMatrixWorld(true);
  return new Box3().setFromObject(root, true);
};

describe('chibi figure merge and cache (V26-99 P2-3)', () => {
  const palette = readChibiPalette(document.body);
  const ramp = toonRamp();
  const figure = drawableOf(null);

  it('merges the static parts per material: far fewer meshes, the same vertices and pose', () => {
    const plain = buildFigure(palette, ramp, figure, { pose: 'run', lowDetail: true });
    const merged = buildFigure(palette, ramp, figure, {
      pose: 'run',
      lowDetail: true,
      merge: true,
    });
    expect(meshes(merged.root).length).toBeLessThan(meshes(plain.root).length / 2);
    expect(vertices(merged.root)).toBe(vertices(plain.root));
    for (const t of [0, 0.37, 1.2]) {
      plain.tick(t);
      merged.tick(t);
      const a = box(plain.root);
      const b = box(merged.root);
      expect(b.min.distanceTo(a.min)).toBeLessThan(1e-4);
      expect(b.max.distanceTo(a.max)).toBeLessThan(1e-4);
    }
    // the plain colours travel in the vertices of the shared toon material
    const toon = meshes(merged.root).find((m) => m.geometry.getAttribute('color'));
    expect(toon).toBeDefined();
    expect(merged.root.userData['chibiTone']).toMatchObject({ body: expect.any(Number) });
  });

  it('builds a figure code once and clones it; a released clone leaves the shared parts alone', () => {
    const cache = createFigureCache(palette, ramp);
    const options = { pose: 'idle', lowDetail: true } as const;
    expect(cache.has(figure, options)).toBe(false);
    const a = cache.get(figure, options);
    expect(cache.has(figure, options)).toBe(true);
    const b = cache.get(figure, { ...options, phase: 0.5 });
    const ga = meshes(a.root).map((m) => m.geometry);
    const gb = meshes(b.root).map((m) => m.geometry);
    expect(gb).toEqual(ga);
    let disposed = 0;
    for (const g of ga) g.addEventListener('dispose', () => disposed++);
    // the clones are posed independently (their phases differ)
    a.tick(0.4);
    b.tick(0.4);
    expect(box(a.root).max.y).not.toBeCloseTo(box(b.root).max.y, 6);
    cache.release(a);
    disposeTree(b.root, new Set([ramp]));
    expect(disposed).toBe(0);
    cache.release(b);
    cache.dispose();
    expect(disposed).toBe(ga.length);
  });
});
