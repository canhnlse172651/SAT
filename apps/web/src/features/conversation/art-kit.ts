/**
 * 022 V26-61 — small builders shared by the 3D places of topics 3 – 8: figures, plants, Hanzi signs drawn into canvases,
 * the shell of a room (floor, walls, low front wall with the door) and the sidewalk outside. Decoration only.
 */
import type { DrawableFigure, RoomBox } from '@sat/shared';
import { seeded } from '@sat/shared';
import {
  CanvasTexture,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';
import { Builder, lamp, planter } from '../village/city-art';

export function figure(
  base: 'male' | 'female',
  skin: DrawableFigure['skin'],
  hair: DrawableFigure['hair'],
  hairColor: DrawableFigure['hairColor'],
  top: DrawableFigure['top'],
  bottom: DrawableFigure['bottom'],
  shoes: DrawableFigure['shoes'],
  accessory: DrawableFigure['accessory'] = 'none',
): DrawableFigure {
  return {
    base,
    skin,
    hair,
    hairColor,
    hat: 'none',
    top,
    bottom,
    outfit: 'none',
    topColor: 'white',
    bottomColor: 'black',
    outfitColor: 'red',
    accessory,
    shoes,
  };
}

export function pot(b: Builder, x: number, z: number, s = 1): void {
  b.cyl('stone', x, 0, z, 0.3 * s, 0.5 * s, 14, 1.15);
  b.sphere('leaf', x, 0.85 * s, z, 0.45 * s);
  b.sphere('leaf2', x + 0.18 * s, 1.15 * s, z + 0.08, 0.32 * s);
}

/** A box spanning a plan rectangle, from y0 to y0 + h. */
export function slab(b: Builder, key: string, r: RoomBox, y0: number, h: number): void {
  b.box(key, (r.x0 + r.x1) / 2, y0 + h / 2, (r.z0 + r.z1) / 2, r.x1 - r.x0, h, r.z1 - r.z0);
}

/** A counter: body, top and a front stripe facing +z. */
export function counter(
  b: Builder,
  r: RoomBox,
  body: string,
  top: string,
  stripe: string,
  h = 1.0,
): void {
  slab(b, body, r, 0, h);
  b.box(
    top,
    (r.x0 + r.x1) / 2,
    h + 0.03,
    (r.z0 + r.z1) / 2,
    r.x1 - r.x0 + 0.1,
    0.06,
    r.z1 - r.z0 + 0.12,
  );
  b.box(stripe, (r.x0 + r.x1) / 2, h * 0.7, r.z1 + 0.01, r.x1 - r.x0, 0.07, 0.02);
}

/**
 * The shell of a place: floor (`floor` key, textured), back and side walls of height `h`, a wainscot, the low front wall
 * with a door gap at `door`, a doormat. The camera looks over the front wall.
 */
export function shell(
  b: Builder,
  box: RoomBox,
  door: { x: number; half: number },
  keys: { floor: string; back: string; side: string; front: string; wainscot: string },
  h = 2.8,
): void {
  const { x0, x1, z0, z1 } = box;
  const w = x1 - x0;
  const d = z1 - z0;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  b.box(keys.floor, cx, -0.05, cz, w, 0.1, d, 0, 1);
  b.box(keys.back, cx, h / 2, z0 - 0.1, w + 0.4, h, 0.2);
  for (const s of [-1, 1])
    b.box(keys.side, s > 0 ? x1 + 0.1 : x0 - 0.1, h / 2, cz, 0.2, h, d + 0.4);
  b.box(keys.wainscot, cx, 0.45, z0 + 0.01, w, 0.9, 0.04);
  const l = door.x - door.half;
  const r = door.x + door.half;
  if (l > x0) b.box(keys.front, (x0 + l) / 2, 0.2, z1 + 0.1, l - x0 + 0.2, 0.4, 0.2);
  if (r < x1) b.box(keys.front, (r + x1) / 2, 0.2, z1 + 0.1, x1 - r + 0.2, 0.4, 0.2);
  for (const x of [l, r]) b.box('gold', x, 0.6, z1 + 0.1, 0.1, 1.2, 0.24);
  b.box('trim', door.x, 0.006, z1 - 0.45, door.half * 1.7, 0.01, 0.7);
}

/** The sidewalk round a place: paving, a kerb band in front, lamps and planters on both sides. */
export function sidewalk(b: Builder, box: RoomBox, seed: number): void {
  const rng = seeded(seed);
  b.box('paving@paving', 0, -0.09, (box.z0 + box.z1) / 2, 90, 0.1, 70, 0, 1);
  b.box('kerb', 0, -0.035, box.z1 + 0.75, 90, 0.01, 0.9);
  for (const s of [-1, 1]) {
    const x = s > 0 ? box.x1 + 1.3 : box.x0 - 1.3;
    lamp(b, x, box.z1 + 0.9, -0.04);
    lamp(b, x, box.z0 + 2.6, -0.04);
    planter(b, s > 0 ? box.x1 + 2.6 : box.x0 - 2.6, (box.z0 + box.z1) / 2, rng, -0.04);
  }
}

/** Signs with Hanzi (or text) drawn into canvases, standing against a wall; one material and texture each. */
export function signs(
  list: readonly {
    text: string;
    x: number;
    y: number;
    z: number;
    w: number;
    h: number;
    bg: string;
    fg: string;
    border?: string;
    /** Rotation about y (0 = facing +z). */
    ry?: number;
    size?: number;
  }[],
  font: string,
): { meshes: Mesh[]; dispose: () => void } {
  const meshes: Mesh[] = [];
  const disposables: { dispose(): void }[] = [];
  if (typeof document !== 'undefined')
    for (const s of list) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = Math.max(64, Math.round((512 * s.h) / s.w));
      const g = canvas.getContext('2d');
      if (!g) continue;
      g.fillStyle = s.bg;
      g.fillRect(0, 0, canvas.width, canvas.height);
      if (s.border) {
        g.strokeStyle = s.border;
        g.lineWidth = 10;
        g.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
      }
      g.fillStyle = s.fg;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `bold ${s.size ?? Math.round(canvas.height * 0.6)}px ${font}`;
      g.fillText(s.text, canvas.width / 2, canvas.height / 2 + 4);
      const tex = new CanvasTexture(canvas);
      tex.colorSpace = SRGBColorSpace;
      const m = new MeshBasicMaterial({ map: tex });
      const mesh = new Mesh(new PlaneGeometry(s.w, s.h), m);
      mesh.position.set(s.x, s.y, s.z);
      mesh.rotation.y = s.ry ?? 0;
      meshes.push(mesh);
      disposables.push(tex, m);
    }
  return { meshes, dispose: () => disposables.forEach((d) => d.dispose()) };
}

/** A group from a builder callback (props shown by the story state, things a character holds). */
export function group(material: (key: string) => Material, draw: (b: Builder) => void): Group {
  const b = new Builder();
  draw(b);
  const g = new Group();
  for (const m of b.meshes(material)) g.add(m);
  return g;
}
