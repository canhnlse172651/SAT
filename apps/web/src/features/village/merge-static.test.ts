import { BoxGeometry, Color, Matrix4, Mesh, MeshLambertMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { vcClassOf } from './city-art';
import { createMaterialClasses, mergeable, mergeStaticParts } from './merge-static';

describe('static merge of the S26 map (V26-99 P2)', () => {
  it('maps the material keys of the town to shared vertex-coloured classes', () => {
    expect(vcClassOf('ground')).toEqual({ cls: 'vc:lambert:0:', colour: 'grass2' });
    expect(vcClassOf('flat:lamp')).toEqual({ cls: 'vc:basic:0:', colour: 'lamp' });
    expect(vcClassOf('cobble@cobble')).toEqual({ cls: 'vc:lambert:0:cobble', colour: 'cobble' });
    expect(vcClassOf('water')).toEqual({ cls: 'vc:lambert:2:', colour: 'water' });
    expect(vcClassOf('nonsense')).toEqual({ cls: 'vc:lambert:0:', colour: 'stone' });
  });

  it('merges plain colour meshes into one mesh per class and area, colours in the vertices', () => {
    const red = new MeshLambertMaterial({ color: new Color(1, 0, 0) });
    const blue = new MeshLambertMaterial({ color: new Color(0, 0, 1) });
    const at = (x: number, material: MeshLambertMaterial) => {
      const mesh = new Mesh(new BoxGeometry(1, 1, 1), material);
      mesh.castShadow = true;
      return { mesh, matrix: new Matrix4().makeTranslation(x, 0, 0) };
    };
    const parts = [at(1, red), at(2, blue), at(60, red)];
    expect(parts.every((p) => mergeable(p.mesh))).toBe(true);
    const classes = createMaterialClasses();
    const out = mergeStaticParts(parts, classes.classify, (x) => (x < 30 ? 0 : 1), 30);
    // two areas: the two near boxes merged, the far one alone — one shared material
    expect(out).toHaveLength(2);
    expect(new Set(out.map((m) => m.material)).size).toBe(1);
    const near = out.find((m) => m.geometry.getAttribute('position').count === 48);
    expect(near).toBeDefined();
    const colour = near?.geometry.getAttribute('color');
    expect(colour?.normalized).toBe(true);
    // red first, then blue (16-bit)
    expect([colour?.getX(0), colour?.getZ(0)]).toEqual([1, 0]);
    expect([colour?.getX(24), colour?.getZ(24)]).toEqual([0, 1]);
    // placed in world coordinates, the faces and shadow flags kept
    near?.geometry.computeBoundingBox();
    expect(near?.geometry.boundingBox?.min.x).toBeCloseTo(0.5);
    expect(near?.geometry.boundingBox?.max.x).toBeCloseTo(2.5);
    expect(near?.geometry.index?.count).toBe(72);
    expect(near?.castShadow).toBe(true);
    // an untextured class carries no texture coordinates
    expect(near?.geometry.getAttribute('uv')).toBeUndefined();
  });
});
