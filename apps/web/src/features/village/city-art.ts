/**
 * The look of the S26 town (019 §7 "Bản đồ thành phố", AC-4.1, AC-4.2, NFR-9): canvas-drawn textures (cobbles, paving
 * slabs, roof tiles, grass), a batch builder that writes every static primitive straight into one geometry per material
 * (a few draw calls for hundreds of houses), the town itself — streets with kerbs and zebra crossings, the plaza with a
 * tiered fountain, the park with its pond, houses and shops with gable roofs, windows, doors, awnings, chimneys, signs,
 * balconies and flower boxes, lamps, benches, trees, hedges, flower beds — and the six buildings of §7. Built from
 * primitives only (NFR-1). Lazy chunk with `city-scene.ts`.
 */
import {
  Box3,
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  BufferGeometry as Geometry,
  Group,
  InterleavedBufferAttribute,
  type Material,
  Matrix3,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  Quaternion,
  RepeatWrapping,
  type Side,
  SRGBColorSpace,
  Sphere,
  SphereGeometry,
  type Texture,
  TorusGeometry,
  Uint16BufferAttribute,
  Vector3,
} from 'three';
import { type HouseStyle, ITEM_PLANS, seeded } from '@sat/shared';
import { TOKENS } from './palette-tokens';
import type { ItemId } from './village-items';

/* ---------- palette ---------- */

export type PaletteKey = keyof typeof TOKENS;
export type Palette = Record<PaletteKey, Color>;

export function readPalette(el: HTMLElement): Palette {
  const css = getComputedStyle(el);
  const out = {} as Palette;
  for (const [key, [name, fallback]] of Object.entries(TOKENS) as [
    PaletteKey,
    readonly [string, string],
  ][])
    out[key] = new Color(css.getPropertyValue(name).trim() || fallback);
  return out;
}

/* ---------- textures (grey patterns, tinted by the material colour) ---------- */

function canvas(
  size: number,
  draw: (g: CanvasRenderingContext2D, size: number) => void,
): CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (!g) return null;
  draw(g, size);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  return t;
}

const grey = (v: number) => `rgb(${v},${v},${v})`;

export interface Textures {
  cobble: Texture | null;
  paving: Texture | null;
  roof: Texture | null;
  grass: Texture | null;
  blob: Texture | null;
  brick: Texture | null;
  tiles: Texture | null;
  all: Texture[];
}

export function makeTextures(anisotropy: number): Textures {
  const rand = seeded(2026);
  // cobbles: staggered rounded stones with dark joints
  const cobble = canvas(256, (g, s) => {
    g.fillStyle = grey(150);
    g.fillRect(0, 0, s, s);
    const rowH = 16;
    for (let y = 0; y < s; y += rowH) {
      let x = (y / rowH) % 2 ? -9 : 0;
      while (x < s) {
        const w = 14 + Math.floor(rand() * 9);
        g.fillStyle = grey(212 + Math.floor(rand() * 40));
        g.beginPath();
        g.roundRect(x + 1.5, y + 1.5, w - 3, rowH - 3, 5);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.18)';
        g.beginPath();
        g.roundRect(x + 3, y + 2.5, w - 8, 4, 2);
        g.fill();
        x += w;
      }
    }
  });
  // paving: square slabs, a little uneven
  const paving = canvas(256, (g, s) => {
    g.fillStyle = grey(176);
    g.fillRect(0, 0, s, s);
    const n = 4;
    const cell = s / n;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        g.fillStyle = grey(228 + Math.floor(rand() * 26));
        g.fillRect(i * cell + 2, j * cell + 2, cell - 4, cell - 4);
        g.fillStyle = 'rgba(0,0,0,0.04)';
        g.fillRect(i * cell + 2, j * cell + cell - 10, cell - 4, 8);
      }
  });
  // roof tiles: rows of rounded tiles, each row darker at its lower edge
  const roof = canvas(256, (g, s) => {
    g.fillStyle = grey(196);
    g.fillRect(0, 0, s, s);
    const rowH = 32;
    for (let y = 0; y < s; y += rowH) {
      const off = (y / rowH) % 2 ? 16 : 0;
      for (let x = -32 + off; x < s; x += 32) {
        const grad = g.createLinearGradient(0, y, 0, y + rowH);
        const v = 232 + Math.floor(rand() * 22);
        grad.addColorStop(0, grey(Math.min(255, v + 10)));
        grad.addColorStop(0.75, grey(v - 12));
        grad.addColorStop(1, grey(v - 70));
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(x + 1, y);
        g.lineTo(x + 31, y);
        g.lineTo(x + 31, y + rowH - 10);
        g.quadraticCurveTo(x + 16, y + rowH + 2, x + 1, y + rowH - 10);
        g.closePath();
        g.fill();
      }
    }
  });
  // grass: soft speckles
  const grass = canvas(128, (g, s) => {
    g.fillStyle = grey(236);
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.08)';
      g.fillRect(rand() * s, rand() * s, 2, 1 + rand() * 3);
    }
  });
  // soft round shadow under the chibi
  const blob = canvas(128, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, 'rgba(0,0,0,0.42)');
    r.addColorStop(0.6, 'rgba(0,0,0,0.2)');
    r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, s, s);
  });
  // bricks: staggered rows with light mortar joints
  const brick = canvas(128, (g, s) => {
    g.fillStyle = grey(236);
    g.fillRect(0, 0, s, s);
    const rowH = 16;
    for (let y = 0; y < s; y += rowH) {
      const off = (y / rowH) % 2 ? -16 : 0;
      for (let x = off; x < s; x += 32) {
        g.fillStyle = grey(178 + Math.floor(rand() * 40));
        g.fillRect(x + 1.5, y + 1.5, 29, rowH - 3);
      }
    }
  });
  // tiles: a two-tone chequer of square tiles with thin joints (the Khu trò chơi courtyard)
  const tiles = canvas(128, (g, s) => {
    g.fillStyle = grey(190);
    g.fillRect(0, 0, s, s);
    const n = 4;
    const cell = s / n;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        g.fillStyle = grey((i + j) % 2 ? 214 : 250);
        g.fillRect(i * cell + 1.5, j * cell + 1.5, cell - 3, cell - 3);
      }
  });
  const all = [cobble, paving, roof, grass, blob, brick, tiles].filter(
    (t): t is CanvasTexture => t !== null,
  );
  for (const t of all) t.anisotropy = anisotropy;
  return { cobble, paving, roof, grass, blob, brick, tiles, all };
}

/* ---------- batch builder ---------- */

/**
 * One material's growing geometry (V26-99 P1-2): typed arrays doubled when full instead of JS `number[]` pushes — no
 * boxed numbers, no re-copy into Float32Arrays at the end (`meshes()` hands over exact-size copies).
 */
class Batch {
  // small at first: most batches (one item's part, one material) hold a few hundred vertices
  pos = new Float32Array(3 * 128);
  nor = new Float32Array(3 * 128);
  uv = new Float32Array(2 * 128);
  idx = new Uint32Array(192);
  /** Vertices and indices written so far. */
  verts = 0;
  count = 0;
  /** V26-99 P2 (a Builder with `classOf`): the vertex colours (16-bit), the material key and its shadow flag. */
  col: Uint16Array | null = null;
  material = '';
  cast = true;

  reserve(verts: number, indices: number): void {
    const v = this.verts + verts;
    if (v * 3 > this.pos.length) {
      const size = Math.max(v, (this.pos.length / 3) * 2);
      this.pos = grow(this.pos, size * 3);
      this.nor = grow(this.nor, size * 3);
      this.uv = grow(this.uv, size * 2);
    }
    if (this.col && v * 3 > this.col.length) {
      const next = new Uint16Array(this.pos.length);
      next.set(this.col);
      this.col = next;
    }
    const i = this.count + indices;
    if (i > this.idx.length) this.idx = grow(this.idx, Math.max(i, this.idx.length * 2));
  }
}

/**
 * V26-99 P1-2: the arrays of finished batches (their content copied into the meshes) are reused by the next batches of
 * the build instead of allocating and growing new ones — thousands of small batches otherwise cost more in allocation
 * than in writing. Emptied by `releaseBatchPool()` when the build is over.
 */
const batchPool: Batch[] = [];
const POOL_MAX = 64;
/** Only batches up to this many vertices are kept (the town's large ones are not held on to). */
const POOL_VERTS = 16_384;
function newBatch(): Batch {
  const b = batchPool.pop();
  if (!b) return new Batch();
  b.verts = 0;
  b.count = 0;
  b.col = null;
  b.material = '';
  b.cast = true;
  return b;
}
/** Frees the pooled arrays (the scene calls it once its build is over). */
export function releaseBatchPool(): void {
  batchPool.length = 0;
}

function grow<T extends Float32Array | Uint32Array>(a: T, size: number): T {
  const next = new (a.constructor as new (n: number) => T)(size);
  next.set(a);
  return next;
}

const templates = new Map<string, BufferGeometry>();
export function template(key: string, make: () => BufferGeometry): BufferGeometry {
  let g = templates.get(key);
  if (!g) {
    g = make();
    templates.set(key, g);
  }
  return g;
}
export function disposeTemplates(): void {
  for (const g of templates.values()) g.dispose();
  templates.clear();
}

export const unitBox = () => template('box', () => new BoxGeometry(1, 1, 1));
export const unitCyl = (seg: number, top = 1) =>
  template(`cyl${seg}-${top}`, () => new CylinderGeometry(top, 1, 1, seg));
export const unitSphere = (w = 12, h = 9) =>
  template(`sph${w}-${h}`, () => new SphereGeometry(1, w, h));
export const unitCone = (seg: number) => template(`cone${seg}`, () => new ConeGeometry(1, 1, seg));
export const unitDisc = (seg = 40) =>
  template(`disc${seg}`, () => new CircleGeometry(1, seg).rotateX(-Math.PI / 2));

const tmpM = new Matrix4();
const tmpNM = new Matrix3();
/** Scratch for the primitives' local placement (used at once by `add`, V26-99 P1-2: no allocation per primitive). */
const tmpL = new Matrix4();
const IDENTITY = new Matrix4();
const tmpP = new Vector3();
const tmpS = new Vector3();
/** Scratch for a primitive's centre (V26-99 P2: its map area). */
const tmpC = new Vector3();
/**
 * An attribute's values as a flat array (V26-99 P1-2: read directly, not through `getX`) — the shared shapes are plain
 * float attributes; an interleaved or normalised one is copied out.
 */
function plain(a: BufferAttribute | InterleavedBufferAttribute): ArrayLike<number> {
  if (
    !(a instanceof InterleavedBufferAttribute) &&
    !a.normalized &&
    a.array.length === a.count * a.itemSize
  )
    return a.array;
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++)
    for (let j = 0; j < a.itemSize; j++) out[i * a.itemSize + j] = a.getComponent(i, j);
  return out;
}
const tmpQ = new Quaternion();
const Y = new Vector3(0, 1, 0);

/**
 * Collects static primitives into one geometry per material key. `push` / `pop` move a local frame (a house, an item);
 * boxes, cylinders, spheres and quads are given in that frame. `uvWorld` gives top faces world-scaled texture
 * coordinates (ground, paving, cobbles).
 */
/** One batch of a builder as plain arrays (V26-99 P2: built in a worker, transferred). */
export interface BatchArrays {
  material: string;
  cast: boolean;
  pos: Float32Array;
  nor: Float32Array;
  uv: Float32Array | null;
  idx: Uint16Array | Uint32Array;
  col: Uint16Array | null;
  /** min x, y, z, max x, y, z */
  box: [number, number, number, number, number, number];
}

/** A mesh of exported batch arrays, its bounds computed in one pass (like `Builder.meshes`). */
export function meshFromArrays(a: BatchArrays, material: Material): Mesh {
  const g = new Geometry();
  g.setAttribute('position', new BufferAttribute(a.pos, 3));
  g.setAttribute('normal', new BufferAttribute(a.nor, 3));
  if (a.uv) g.setAttribute('uv', new BufferAttribute(a.uv, 2));
  if (a.col) g.setAttribute('color', new Uint16BufferAttribute(a.col, 3, true));
  g.setIndex(new BufferAttribute(a.idx, 1));
  const [x0, y0, z0, x1, y1, z1] = a.box;
  g.boundingBox = new Box3(new Vector3(x0, y0, z0), new Vector3(x1, y1, z1));
  g.boundingSphere = new Sphere(
    new Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
    Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2,
  );
  const m = new Mesh(g, material);
  m.castShadow = a.cast;
  m.receiveShadow = true;
  m.userData['batch'] = a.material;
  return m;
}

/** The plain-colour texture names of `makeTextures` a material key may use (`<colour>@<texture>`). */
const KEY_TEXTURES = ['cobble', 'paving', 'roof', 'grass', 'brick', 'tiles'] as const;

/**
 * V26-99 P2: the shared vertex-coloured class of a material key of `materialFor` — `vc:<lambert|basic>:<side>:<texture>`
 * and the palette colour its vertices carry (the same look: a plain colour times the class's texture).
 */
export function vcClassOf(key: string): {
  cls: string;
  colour: PaletteKey;
  mix?: { to: PaletteKey; t: number };
} {
  if (key === 'ground') return { cls: 'vc:lambert:0:', colour: 'grass2' };
  // V26-107: `ground:<colour>` — lit, plain, casting no shadow (the mountains, the river's banks); `ground:<a>~<b>~<n>`
  // = colour a mixed with n eighths of colour b (the mountains' facets: slopes, cliffs, snow, haze)
  if (key.startsWith('ground:')) {
    const [c, to, n] = key.slice(7).split('~') as [string, string | undefined, string | undefined];
    const colour = c in TOKENS ? (c as PaletteKey) : 'grass2';
    if (to && to in TOKENS && n !== undefined)
      return { cls: 'vc:lambert:0:', colour, mix: { to: to as PaletteKey, t: Number(n) / 8 } };
    return { cls: 'vc:lambert:0:', colour };
  }
  if (key.startsWith('flat:')) {
    const c = key.slice(5);
    return { cls: 'vc:basic:0:', colour: c in TOKENS ? (c as PaletteKey) : 'lamp' };
  }
  const [color, map] = key.split('@') as [string, string | undefined];
  const tex = map && (KEY_TEXTURES as readonly string[]).includes(map) ? map : '';
  return {
    cls: `vc:lambert:${key === 'water' ? DoubleSide : 0}:${tex}`,
    colour: color in TOKENS ? (color as PaletteKey) : 'stone',
  };
}

/** The colour of a `ground:` key (`vcClassOf`): its palette colour, mixed with the second one when it names a mix. */
export function groundColour(key: string, p: Partial<Record<PaletteKey, Color>>): Color {
  const c = vcClassOf(key);
  const out = (p[c.colour] ?? p.grass2 ?? new Color()).clone();
  const to = c.mix && p[c.mix.to];
  if (c.mix && to) out.lerp(to, c.mix.t);
  return out;
}

/** The shared material of a `vc:` class key (`vcClassOf`, `createMaterialClasses`). */
export function vcMaterial(cls: string, t: Textures): Material {
  const [, kind, side, tex] = cls.split(':') as [string, string, string, string];
  const map = tex ? ((t as unknown as Record<string, Texture | null>)[tex] ?? null) : null;
  const params = { vertexColors: true, side: Number(side) as Side, map };
  return kind === 'basic' ? new MeshBasicMaterial(params) : new MeshLambertMaterial(params);
}

/**
 * V26-99 P2 (S26): a Builder that sorts its primitives by map area and material class. `areaOf` names the area of a world
 * point (a primitive wider than `areaSize` goes to area -1); `classOf` maps a material key to a shared material class
 * whose colour the primitive's vertices carry (16-bit), or null to keep the key's own material.
 */
export interface BuilderOptions {
  areaOf?: (x: number, z: number) => number;
  areaSize?: number;
  classOf?: (key: string) => { cls: string; colour: Color } | null;
}

/** Whether the batches of a material key cast shadows (the unlit glow and the ground do not). */
const castsShadow = (key: string) => !key.startsWith('flat:') && !key.startsWith('ground');

export class Builder {
  readonly batches = new Map<string, Batch>();
  private frame = new Matrix4();
  private stack: Matrix4[] = [];
  private readonly classes = new Map<string, { cls: string; colour: Color } | null>();

  constructor(private readonly options: BuilderOptions = {}) {}

  /** Enters a frame moved to (x, y, z), turned by `ry` and scaled by `s` (a number or per axis — 024: the Buddha statue). */
  push(
    x: number,
    y: number,
    z: number,
    ry = 0,
    s: number | readonly [number, number, number] = 1,
  ): void {
    const [sx, sy, sz] = typeof s === 'number' ? [s, s, s] : s;
    this.stack.push(this.frame.clone());
    this.frame.multiply(
      new Matrix4().compose(
        new Vector3(x, y, z),
        tmpQ.setFromAxisAngle(Y, ry),
        new Vector3(sx, sy, sz),
      ),
    );
  }

  pop(): void {
    this.frame = this.stack.pop() ?? new Matrix4();
  }

  private batch(key: string): Batch {
    let b = this.batches.get(key);
    if (!b) {
      b = newBatch();
      this.batches.set(key, b);
    }
    return b;
  }

  /** Appends `geo` placed by `local` (then the current frame). */
  add(key: string, geo: BufferGeometry, local: Matrix4, uvWorld = 0): void {
    const m = tmpM.multiplyMatrices(this.frame, local);
    let b: Batch;
    let colour: Color | null = null;
    if (this.options.areaOf || this.options.classOf) {
      // V26-99 P2: sorted by material class and map area
      let batchKey = key;
      let material = key;
      if (this.options.classOf) {
        let c = this.classes.get(key);
        if (c === undefined) {
          c = this.options.classOf(key);
          this.classes.set(key, c);
        }
        if (c) {
          colour = c.colour;
          material = c.cls;
          batchKey = `${c.cls}|${castsShadow(key) ? 1 : 0}`;
        }
      }
      if (this.options.areaOf) {
        if (!geo.boundingSphere) geo.computeBoundingSphere();
        const sphere = geo.boundingSphere;
        tmpC.copy(sphere?.center ?? tmpC.set(0, 0, 0)).applyMatrix4(m);
        const wide =
          (sphere?.radius ?? 0) * 2 * m.getMaxScaleOnAxis() > (this.options.areaSize ?? Infinity);
        batchKey += `#${wide ? -1 : this.options.areaOf(tmpC.x, tmpC.z)}`;
      }
      b = this.batch(batchKey);
      if (!b.material) {
        b.material = material;
        b.cast = castsShadow(key);
      }
      if (colour && !b.col) b.col = new Uint16Array(b.pos.length);
    } else b = this.batch(key);
    const nm = tmpNM.getNormalMatrix(m);
    const p = plain(geo.getAttribute('position'));
    const n = plain(geo.getAttribute('normal'));
    const uvAttr = geo.getAttribute('uv') as
      BufferAttribute | InterleavedBufferAttribute | undefined;
    const uv = uvAttr ? plain(uvAttr) : null;
    const index = geo.getIndex();
    const count = geo.getAttribute('position').count;
    b.reserve(count, index ? index.count : count);
    const base = b.verts;
    // the matrices' elements read once (column-major); an affine transform (no perspective divide)
    const e = m.elements;
    const m0 = e[0]!,
      m1 = e[1]!,
      m2 = e[2]!,
      m4 = e[4]!,
      m5 = e[5]!,
      m6 = e[6]!;
    const m8 = e[8]!,
      m9 = e[9]!,
      m10 = e[10]!,
      m12 = e[12]!,
      m13 = e[13]!,
      m14 = e[14]!;
    const ne = nm.elements;
    const n0 = ne[0]!,
      n1 = ne[1]!,
      n2 = ne[2]!,
      n3 = ne[3]!,
      n4 = ne[4]!,
      n5 = ne[5]!;
    const n6 = ne[6]!,
      n7 = ne[7]!,
      n8 = ne[8]!;
    const { pos, nor, uv: uvs } = b;
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const x = p[i3]!;
      const y = p[i3 + 1]!;
      const z = p[i3 + 2]!;
      const wx = m0 * x + m4 * y + m8 * z + m12;
      const wy = m1 * x + m5 * y + m9 * z + m13;
      const wz = m2 * x + m6 * y + m10 * z + m14;
      const o3 = (base + i) * 3;
      pos[o3] = wx;
      pos[o3 + 1] = wy;
      pos[o3 + 2] = wz;
      const nx = n[i3]!;
      const ny = n[i3 + 1]!;
      const nz = n[i3 + 2]!;
      const tx = n0 * nx + n3 * ny + n6 * nz;
      const ty = n1 * nx + n4 * ny + n7 * nz;
      const tz = n2 * nx + n5 * ny + n8 * nz;
      const k = 1 / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1);
      nor[o3] = tx * k;
      nor[o3 + 1] = ty * k;
      nor[o3 + 2] = tz * k;
      const o2 = (base + i) * 2;
      if (uvWorld) {
        uvs[o2] = wx * uvWorld;
        uvs[o2 + 1] = wz * uvWorld;
      } else if (uv) {
        uvs[o2] = uv[i * 2]!;
        uvs[o2 + 1] = uv[i * 2 + 1]!;
      } else {
        uvs[o2] = 0;
        uvs[o2 + 1] = 0;
      }
    }
    if (colour && b.col) {
      const r = Math.round(Math.min(1, Math.max(0, colour.r)) * 65535);
      const g = Math.round(Math.min(1, Math.max(0, colour.g)) * 65535);
      const bl = Math.round(Math.min(1, Math.max(0, colour.b)) * 65535);
      const col = b.col;
      for (let i = 0; i < count; i++) {
        const o3 = (base + i) * 3;
        col[o3] = r;
        col[o3 + 1] = g;
        col[o3 + 2] = bl;
      }
    }
    const idx = b.idx;
    let c = b.count;
    if (index) {
      const ia = index.array;
      for (let i = 0; i < index.count; i++) idx[c++] = base + ia[i]!;
    } else for (let i = 0; i < count; i++) idx[c++] = base + i;
    b.count = c;
    b.verts = base + count;
  }

  box(
    key: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    ry = 0,
    uvWorld = 0,
  ): void {
    this.add(
      key,
      unitBox(),
      tmpL.compose(tmpP.set(x, y, z), tmpQ.setFromAxisAngle(Y, ry), tmpS.set(w, h, d)),
      uvWorld,
    );
  }

  /** A cylinder standing on y (bottom) with radius r (top radius r * top). */
  cyl(key: string, x: number, y: number, z: number, r: number, h: number, seg = 12, top = 1): void {
    this.add(
      key,
      unitCyl(seg, top),
      tmpL.compose(tmpP.set(x, y + h / 2, z), tmpQ.identity(), tmpS.set(r, h, r)),
    );
  }

  sphere(
    key: string,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry = rx,
    rz = rx,
    seg = 12,
  ): void {
    this.add(
      key,
      unitSphere(seg, Math.max(6, Math.round(seg * 0.75))),
      tmpL.compose(tmpP.set(x, y, z), tmpQ.identity(), tmpS.set(rx, ry, rz)),
    );
  }

  cone(key: string, x: number, y: number, z: number, r: number, h: number, seg = 8, ry = 0): void {
    this.add(
      key,
      unitCone(seg),
      tmpL.compose(tmpP.set(x, y + h / 2, z), tmpQ.setFromAxisAngle(Y, ry), tmpS.set(r, h, r)),
    );
  }

  disc(
    key: string,
    x: number,
    y: number,
    z: number,
    r: number,
    seg = 40,
    uvWorld = 0,
    sz = r,
  ): void {
    this.add(
      key,
      unitDisc(seg),
      tmpL.compose(tmpP.set(x, y, z), tmpQ.identity(), tmpS.set(r, 1, sz)),
      uvWorld,
    );
  }

  /** A flat quad (two triangles) a, b, c, d counter-clockwise seen from the front, with its own uvs. */
  quad(key: string, a: Vector3, b: Vector3, c: Vector3, d: Vector3, uv: [number, number][]): void {
    const g = new Geometry();
    g.setAttribute(
      'position',
      new Float32BufferAttribute(
        [a, b, c, d].flatMap((v) => [v.x, v.y, v.z]),
        3,
      ),
    );
    g.setAttribute('uv', new Float32BufferAttribute(uv.flat(), 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.computeVertexNormals();
    this.add(key, g, IDENTITY);
    g.dispose();
  }

  tri(
    key: string,
    a: Vector3,
    b: Vector3,
    c: Vector3,
    uv: [number, number][] = [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
  ): void {
    const g = new Geometry();
    g.setAttribute(
      'position',
      new Float32BufferAttribute(
        [a, b, c].flatMap((v) => [v.x, v.y, v.z]),
        3,
      ),
    );
    g.setAttribute('uv', new Float32BufferAttribute(uv.flat(), 2));
    g.setIndex([0, 1, 2]);
    g.computeVertexNormals();
    this.add(key, g, IDENTITY);
    g.dispose();
  }

  /**
   * V26-99 P2: the batches as plain arrays (exact sizes) — what a worker hands back to the scene (`meshFromArrays`).
   * The builder is emptied like by `meshes()`.
   */
  exportBatches(): BatchArrays[] {
    const out: BatchArrays[] = [];
    for (const [key, b] of this.batches) {
      if (!b.count) continue;
      const idx = b.idx.subarray(0, b.count);
      const material = b.material || key;
      const pos = b.pos.slice(0, b.verts * 3);
      // the bounds here too (a worker computes them off the main thread)
      let x0 = Infinity;
      let y0 = Infinity;
      let z0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      let z1 = -Infinity;
      for (let i = 0; i < pos.length; i += 3) {
        const x = pos[i]!;
        const y = pos[i + 1]!;
        const z = pos[i + 2]!;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
      }
      out.push({
        material,
        cast: b.material ? b.cast : castsShadow(key),
        pos,
        nor: b.nor.slice(0, b.verts * 3),
        // an untextured vertex-coloured class needs no texture coordinates (less to upload)
        uv:
          material.startsWith('vc:') && material.endsWith(':') ? null : b.uv.slice(0, b.verts * 2),
        idx: b.verts <= 65535 ? new Uint16Array(idx) : idx.slice(),
        col: b.col ? b.col.slice(0, b.verts * 3) : null,
        box: [x0, y0, z0, x1, y1, z1],
      });
    }
    this.batches.clear();
    return out;
  }

  /** One mesh per material key (shadows on). */
  meshes(material: (key: string) => Material): Mesh[] {
    const out: Mesh[] = [];
    for (const [key, b] of this.batches) {
      if (!b.count) continue;
      const g = new Geometry();
      g.setAttribute('position', new BufferAttribute(b.pos.slice(0, b.verts * 3), 3));
      g.setAttribute('normal', new BufferAttribute(b.nor.slice(0, b.verts * 3), 3));
      g.setAttribute('uv', new BufferAttribute(b.uv.slice(0, b.verts * 2), 2));
      // 16-bit indices when they fit (half the memory, the common case for one item's batch)
      const idx = b.idx.subarray(0, b.count);
      g.setIndex(new BufferAttribute(b.verts <= 65535 ? new Uint16Array(idx) : idx.slice(), 1));
      // V26-99 P1-2: the bounds in one tight pass over the positions (the sphere around the box)
      const pos = g.getAttribute('position').array as Float32Array;
      let x0 = Infinity;
      let y0 = Infinity;
      let z0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      let z1 = -Infinity;
      for (let i = 0; i < pos.length; i += 3) {
        const x = pos[i]!;
        const y = pos[i + 1]!;
        const z = pos[i + 2]!;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
      }
      g.boundingBox = new Box3(new Vector3(x0, y0, z0), new Vector3(x1, y1, z1));
      g.boundingSphere = new Sphere(
        new Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
        Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2,
      );
      if (b.col)
        g.setAttribute('color', new Uint16BufferAttribute(b.col.slice(0, b.verts * 3), 3, true));
      const matKey = b.material || key;
      const m = new Mesh(g, material(matKey));
      m.castShadow = b.material ? b.cast : castsShadow(key);
      m.receiveShadow = true;
      m.userData['batch'] = matKey;
      out.push(m);
    }
    // the content is copied out: the arrays serve the next batches of the build
    for (const b of this.batches.values())
      if (batchPool.length < POOL_MAX && b.pos.length <= 3 * POOL_VERTS) batchPool.push(b);
    this.batches.clear();
    return out;
  }
}

/* ---------- building parts ---------- */

/** Material keys: a palette colour, `<colour>@<texture>` for a textured one, `flat:<colour>` unlit (glowing glass). */
export const tex = (
  color: PaletteKey,
  t: 'cobble' | 'paving' | 'roof' | 'grass' | 'brick' | 'tiles',
): string => `${color}@${t}`;

/**
 * A gable roof over a w × d footprint whose walls end at height y: ridge along x (`along = 'x'`) or along z. Tiled
 * slopes (`roofKey`), gable triangles in the wall colour, a ridge cap.
 */
function gableRoof(
  b: Builder,
  w: number,
  d: number,
  y: number,
  rh: number,
  roofKey: PaletteKey,
  wallKey: PaletteKey,
  along: 'x' | 'z',
): void {
  const o = 0.16;
  const key = tex(roofKey, 'roof');
  if (along === 'x') {
    const x0 = -w / 2 - o;
    const x1 = w / 2 + o;
    const zf = d / 2 + o;
    const slope = Math.hypot(d / 2 + o, rh);
    const yLow = y - (o * rh) / (d / 2);
    const top = y + rh;
    // front (+z) and back slopes
    b.quad(
      key,
      new Vector3(x0, yLow, zf),
      new Vector3(x1, yLow, zf),
      new Vector3(x1, top, 0),
      new Vector3(x0, top, 0),
      [
        [0, 0],
        [x1 - x0, 0],
        [x1 - x0, slope],
        [0, slope],
      ],
    );
    b.quad(
      key,
      new Vector3(x1, yLow, -zf),
      new Vector3(x0, yLow, -zf),
      new Vector3(x0, top, 0),
      new Vector3(x1, top, 0),
      [
        [0, 0],
        [x1 - x0, 0],
        [x1 - x0, slope],
        [0, slope],
      ],
    );
    // undersides of the eaves are not seen; gables
    b.tri(
      wallKey,
      new Vector3(-w / 2, y, -d / 2),
      new Vector3(-w / 2, y, d / 2),
      new Vector3(-w / 2, top - 0.02, 0),
    );
    b.tri(
      wallKey,
      new Vector3(w / 2, y, d / 2),
      new Vector3(w / 2, y, -d / 2),
      new Vector3(w / 2, top - 0.02, 0),
    );
    b.box(roofKey, 0, top + 0.02, 0, x1 - x0 + 0.04, 0.08, 0.14);
    // thin fascia boards along the eaves
    b.box('trim', 0, yLow - 0.03, zf, x1 - x0, 0.06, 0.04);
  } else {
    const z0 = -d / 2 - o;
    const z1 = d / 2 + o;
    const xf = w / 2 + o;
    const slope = Math.hypot(w / 2 + o, rh);
    const yLow = y - (o * rh) / (w / 2);
    const top = y + rh;
    b.quad(
      key,
      new Vector3(xf, yLow, z1),
      new Vector3(xf, yLow, z0),
      new Vector3(0, top, z0),
      new Vector3(0, top, z1),
      [
        [0, 0],
        [z1 - z0, 0],
        [z1 - z0, slope],
        [0, slope],
      ],
    );
    b.quad(
      key,
      new Vector3(-xf, yLow, z0),
      new Vector3(-xf, yLow, z1),
      new Vector3(0, top, z1),
      new Vector3(0, top, z0),
      [
        [0, 0],
        [z1 - z0, 0],
        [z1 - z0, slope],
        [0, slope],
      ],
    );
    b.tri(
      wallKey,
      new Vector3(-w / 2, y, d / 2),
      new Vector3(w / 2, y, d / 2),
      new Vector3(0, top - 0.02, d / 2),
    );
    b.tri(
      wallKey,
      new Vector3(w / 2, y, -d / 2),
      new Vector3(-w / 2, y, -d / 2),
      new Vector3(0, top - 0.02, -d / 2),
    );
    b.box(roofKey, 0, top + 0.02, 0, 0.14, 0.08, z1 - z0 + 0.04);
    // a small round window in the front gable
    b.add(
      'frame',
      unitCyl(16),
      new Matrix4().compose(
        new Vector3(0, y + rh * 0.38, d / 2 + 0.01),
        new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2),
        new Vector3(0.16, 0.04, 0.16),
      ),
    );
    b.add(
      'glass',
      unitCyl(16),
      new Matrix4().compose(
        new Vector3(0, y + rh * 0.38, d / 2 + 0.03),
        new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2),
        new Vector3(0.11, 0.03, 0.11),
      ),
    );
  }
}

/** A framed window on a face: `face` = +z (front), -x or +x side; centre (u along the face, y). */
export function windowAt(
  b: Builder,
  face: 'front' | 'left' | 'right',
  u: number,
  y: number,
  half: number,
  rng: () => number,
  shutters: PaletteKey | null,
  flowers: boolean,
): void {
  const W = 0.44;
  const H = 0.56;
  const place = (
    fx: number,
    fy: number,
    fz: number,
    w: number,
    h: number,
    depth: number,
    key: string,
  ) => {
    if (face === 'front') b.box(key, u + fx, fy, half + fz, w, h, depth);
    else if (face === 'right') b.box(key, half + fz, fy, u + fx, depth, h, w);
    else b.box(key, -half - fz, fy, u + fx, depth, h, w);
  };
  place(0, y, 0.015, W + 0.08, H + 0.08, 0.05, 'frame');
  place(0, y, 0.035, W - 0.04, H - 0.04, 0.03, 'glass');
  place(0, y, 0.05, 0.04, H - 0.04, 0.02, 'frame');
  place(0, y + 0.04, 0.05, W - 0.04, 0.035, 0.02, 'frame');
  place(0, y - H / 2 - 0.06, 0.06, W + 0.16, 0.05, 0.14, 'frame');
  if (shutters) {
    place(-W / 2 - 0.13, y, 0.03, 0.15, H + 0.02, 0.04, shutters);
    place(W / 2 + 0.13, y, 0.03, 0.15, H + 0.02, 0.04, shutters);
  }
  if (flowers) {
    place(0, y - H / 2 - 0.15, 0.1, W + 0.06, 0.12, 0.16, 'wood');
    const colors: PaletteKey[] = ['flower1', 'flower2', 'flower3', 'flower4'];
    for (let i = -1; i <= 1; i++) {
      const c = colors[Math.floor(rng() * colors.length)] ?? 'flower1';
      const fx = i * 0.15;
      if (face === 'front') b.sphere(c, u + fx, y - H / 2 - 0.06, half + 0.12, 0.08, 0.07, 0.08, 6);
      else if (face === 'right')
        b.sphere(c, half + 0.12, y - H / 2 - 0.06, u + fx, 0.08, 0.07, 0.08, 6);
      else b.sphere(c, -half - 0.12, y - H / 2 - 0.06, u + fx, 0.08, 0.07, 0.08, 6);
    }
    if (face === 'front') b.sphere('leaf', u, y - H / 2 - 0.08, half + 0.1, 0.24, 0.06, 0.08, 6);
  }
}

export interface HouseOptions {
  w: number;
  d: number;
  /** Wall height (1 or 2 storeys). */
  h: number;
  wall: PaletteKey;
  roof: PaletteKey;
  ridge: 'x' | 'z';
  /** The street side has a door (only drawn on the +z face — the −z face is never seen). */
  door: boolean;
  shop: boolean;
  chimney: boolean;
  balcony: boolean;
  shutters: PaletteKey | null;
}

/** A decorative house in the current frame, footprint centred on 0, ground at y = 0, front = +z. */
export function house(b: Builder, o: HouseOptions, rng: () => number): { top: number } {
  const { w, d, h } = o;
  b.box('stone', 0, 0.09, 0, w + 0.08, 0.18, d + 0.08);
  b.box(o.wall, 0, 0.18 + (h - 0.18) / 2, 0, w, h - 0.18, d);
  // corner posts and the band between storeys
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) b.box('trim', (sx * w) / 2, h / 2, (sz * d) / 2, 0.09, h, 0.09);
  const two = h > 1.9;
  if (two) b.box('trim', 0, 1.16, 0, w + 0.05, 0.07, d + 0.05);
  const rh = (o.ridge === 'x' ? d : w) * 0.42;
  gableRoof(b, w, d, h, rh, o.roof, o.wall, o.ridge);
  if (o.chimney) {
    const cx = (rng() - 0.5) * w * 0.5;
    const cz = o.ridge === 'x' ? -d * 0.18 : 0;
    const cxx = o.ridge === 'x' ? cx : w * 0.2;
    b.box('wall4', cxx, h + rh * 0.55, cz, 0.3, rh * 0.9 + 0.3, 0.3);
    b.box('post', cxx, h + rh + 0.12, cz, 0.36, 0.06, 0.36);
  }
  // front: ground floor = door + windows, or a shop window under an awning
  const floors = two ? [0.68, 1.72] : [0.8];
  const cols = Math.max(1, Math.floor((w - 0.3) / 0.85));
  const step = (w - 0.3) / cols;
  const doorCol = Math.floor(cols / 2);
  const doorAt = (u: number) => {
    b.box('frame', u, 0.56, d / 2 + 0.015, 0.62, 0.98, 0.05);
    b.box('door', u, 0.54, d / 2 + 0.04, 0.48, 0.88, 0.04);
    b.box('gold', u + 0.15, 0.52, d / 2 + 0.07, 0.04, 0.04, 0.03);
    b.box('stone', u, 0.04, d / 2 + 0.2, 0.78, 0.08, 0.34);
  };
  floors.forEach((fy, f) => {
    if (f === 0 && o.shop) return;
    for (let c = 0; c < cols; c++) {
      const u = -w / 2 + 0.15 + step * (c + 0.5);
      if (f === 0 && o.door && c === doorCol) doorAt(u);
      else windowAt(b, 'front', u, fy, d / 2, rng, o.shutters, f > 0 && rng() < 0.5);
    }
  });
  if (o.shop) {
    // the door at the right end, a wide display window to its left under a striped awning, a sign above
    const doorU = w / 2 - 0.5;
    if (o.door) doorAt(doorU);
    const x0 = -w / 2 + 0.2;
    const x1 = o.door ? doorU - 0.45 : w / 2 - 0.2;
    const shopW = x1 - x0;
    const left = (x0 + x1) / 2;
    const signY = Math.min(1.48, h - 0.2);
    const awningY = Math.min(1.18, signY - 0.28);
    b.box('frame', left, 0.62, d / 2 + 0.015, shopW + 0.1, 0.74, 0.05);
    b.box('glass', left, 0.62, d / 2 + 0.035, shopW - 0.04, 0.62, 0.03);
    b.box('frame', left, 0.62, d / 2 + 0.05, 0.04, 0.62, 0.02);
    const stripes = Math.max(3, Math.round((shopW + 0.3) / 0.22));
    const aw = (shopW + 0.3) / stripes;
    for (let i = 0; i < stripes; i++) {
      const key: PaletteKey = i % 2 ? 'awning2' : 'awning';
      const m = new Matrix4().compose(
        new Vector3(left - (shopW + 0.3) / 2 + aw * (i + 0.5), awningY, d / 2 + 0.26),
        new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.5),
        new Vector3(aw, 0.04, 0.6),
      );
      b.add(key, unitBox(), m);
    }
    b.box('wood', left, signY, d / 2 + 0.04, Math.min(shopW, 1.4), 0.24, 0.06);
    b.box('frame', left, signY, d / 2 + 0.075, Math.min(shopW, 1.4) - 0.12, 0.14, 0.02);
  }
  if (o.balcony && two) {
    b.box('stone', 0, 1.3, d / 2 + 0.22, Math.min(1.3, w - 0.5), 0.07, 0.44);
    for (let i = -3; i <= 3; i++)
      b.box('post', (i * Math.min(1.3, w - 0.5)) / 6.5, 1.48, d / 2 + 0.42, 0.025, 0.3, 0.025);
    b.box('post', 0, 1.63, d / 2 + 0.42, Math.min(1.3, w - 0.5), 0.03, 0.03);
  }
  // side windows (the −x side is seen in portrait, the +x side in landscape)
  for (const face of ['left', 'right'] as const) {
    const n = Math.max(1, Math.floor((d - 0.4) / 1.0));
    for (const fy of floors)
      for (let k = 0; k < n; k++)
        windowAt(b, face, -d / 2 + 0.2 + ((d - 0.4) / n) * (k + 0.5), fy, w / 2, rng, null, false);
  }
  return { top: h + rh + 0.1 };
}

/* ---------- street furniture, trees ---------- */

export function lamp(b: Builder, x: number, z: number, y = 0.07): void {
  b.cyl('post', x, y, z, 0.1, 0.12, 10);
  b.cyl('post', x, y, z, 0.04, 1.55, 8);
  b.cyl('post', x, y + 1.55, z, 0.12, 0.05, 8);
  b.box('flat:lamp', x, y + 1.72, z, 0.18, 0.26, 0.18);
  b.cone('post', x, y + 1.85, z, 0.16, 0.14, 4, Math.PI / 4);
  b.sphere('post', x, y + 2.02, z, 0.035);
}

export function bench(b: Builder, x: number, z: number, ry: number, y = 0.07): void {
  b.push(x, y, z, ry);
  for (const s of [-0.38, 0.38]) {
    b.box('post', s, 0.16, 0, 0.05, 0.32, 0.34);
    b.box('post', s, 0.42, -0.15, 0.05, 0.36, 0.05);
  }
  for (let i = 0; i < 3; i++) b.box('wood', 0, 0.33, -0.1 + i * 0.1, 0.92, 0.04, 0.08);
  for (let i = 0; i < 2; i++) b.box('wood', 0, 0.48 + i * 0.12, -0.17, 0.92, 0.07, 0.03);
  b.pop();
}

export function tree(
  b: Builder,
  x: number,
  z: number,
  s: number,
  rng: () => number,
  y = 0.07,
): void {
  b.cyl('trunk', x, y, z, 0.09 * s, 0.9 * s, 7, 0.75);
  const leaf: PaletteKey = rng() < 0.3 ? 'leaf2' : 'leaf';
  b.sphere(leaf, x, y + 1.15 * s, z, 0.55 * s, 0.5 * s, 0.55 * s);
  b.sphere(leaf, x + 0.28 * s, y + 0.98 * s, z + 0.12 * s, 0.38 * s, 0.34 * s, 0.38 * s, 10);
  b.sphere(
    rng() < 0.5 ? 'leaf2' : 'leaf',
    x - 0.22 * s,
    y + 1.38 * s,
    z - 0.08 * s,
    0.34 * s,
    0.3 * s,
    0.34 * s,
    10,
  );
}

export function planter(b: Builder, x: number, z: number, rng: () => number, y = 0.07): void {
  b.box('stone', x, y + 0.12, z, 0.56, 0.24, 0.56);
  b.box('grass', x, y + 0.245, z, 0.46, 0.02, 0.46);
  tree(b, x, z, 0.85, rng, y + 0.24);
}

export function flowerBed(
  b: Builder,
  x: number,
  z: number,
  r: number,
  rng: () => number,
  y = 0.075,
): void {
  b.cyl('stone', x, y, z, r + 0.06, 0.12, 20);
  b.cyl('trunk', x, y + 0.12, z, r, 0.02, 20);
  const colors: PaletteKey[] = ['flower1', 'flower2', 'flower3', 'flower4'];
  const n = Math.round(r * r * 18);
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const rr = Math.sqrt(rng()) * (r - 0.08);
    const px = x + Math.cos(a) * rr;
    const pz = z + Math.sin(a) * rr;
    b.sphere('leaf', px, y + 0.17, pz, 0.08, 0.06, 0.08, 6);
    b.sphere(colors[i % colors.length] ?? 'flower1', px, y + 0.24, pz, 0.055, 0.05, 0.055, 6);
  }
}

export function hedge(b: Builder, x: number, z: number, w: number, d: number, y = 0.075): void {
  b.box('hedge', x, y + 0.2, z, w, 0.4, d);
  b.box('leaf', x, y + 0.42, z, w - 0.06, 0.06, d - 0.06);
}

/** A conifer: a short trunk and three stacked cones (V26-47). */
export function pine(b: Builder, x: number, z: number, s: number, y = 0.07): void {
  b.cyl('trunk', x, y, z, 0.08 * s, 0.45 * s, 7);
  b.cone('pine', x, y + 0.35 * s, z, 0.62 * s, 0.9 * s, 10);
  b.cone('pine', x, y + 0.85 * s, z, 0.5 * s, 0.8 * s, 10);
  b.cone('hedge', x, y + 1.3 * s, z, 0.36 * s, 0.7 * s, 10);
}

/** A cherry tree in blossom: a bent trunk and pink crowns (V26-47). */
export function cherry(
  b: Builder,
  x: number,
  z: number,
  s: number,
  rng: () => number,
  y = 0.07,
): void {
  b.cyl('trunk', x, y, z, 0.08 * s, 0.75 * s, 7, 0.7);
  b.cyl('trunk', x + 0.12 * s, y + 0.65 * s, z, 0.05 * s, 0.35 * s, 6, 0.6);
  const k = (): PaletteKey => (rng() < 0.45 ? 'blossom2' : 'blossom');
  b.sphere(k(), x, y + 1.08 * s, z, 0.58 * s, 0.42 * s, 0.58 * s);
  b.sphere(k(), x + 0.36 * s, y + 0.95 * s, z + 0.14 * s, 0.36 * s, 0.3 * s, 0.36 * s, 10);
  b.sphere(k(), x - 0.3 * s, y + 1.22 * s, z - 0.1 * s, 0.34 * s, 0.28 * s, 0.34 * s, 10);
  b.sphere(k(), x - 0.08 * s, y + 0.9 * s, z + 0.38 * s, 0.3 * s, 0.24 * s, 0.3 * s, 10);
}

/* ---------- house styles (V26-47: at least 8 styles, spread over the town) ---------- */

const V = (x: number, y: number, z: number) => new Vector3(x, y, z);

/**
 * A hip roof over w × d whose walls end at height y (slopes on all four sides, ridge along the longer side), tiled
 * (`roofKey`), with a ridge cap and a fascia. Returns the ridge height.
 */
function hipRoof(
  b: Builder,
  w: number,
  d: number,
  y: number,
  rh: number,
  roofKey: PaletteKey,
): number {
  const o = 0.16;
  const key = tex(roofKey, 'roof');
  const W = w / 2 + o;
  const D = d / 2 + o;
  const low = y - o * 0.45;
  const top = y + rh;
  if (w >= d) {
    const r = Math.max(0.02, W - D);
    const sl = Math.hypot(D, top - low);
    b.quad(key, V(-W, low, D), V(W, low, D), V(r, top, 0), V(-r, top, 0), [
      [0, 0],
      [2 * W, 0],
      [W + r, sl],
      [W - r, sl],
    ]);
    b.quad(key, V(W, low, -D), V(-W, low, -D), V(-r, top, 0), V(r, top, 0), [
      [0, 0],
      [2 * W, 0],
      [W + r, sl],
      [W - r, sl],
    ]);
    b.tri(key, V(W, low, D), V(W, low, -D), V(r, top, 0), [
      [0, 0],
      [2 * D, 0],
      [D, sl],
    ]);
    b.tri(key, V(-W, low, -D), V(-W, low, D), V(-r, top, 0), [
      [0, 0],
      [2 * D, 0],
      [D, sl],
    ]);
    b.box(roofKey, 0, top + 0.02, 0, 2 * r + 0.1, 0.07, 0.12);
  } else {
    const r = Math.max(0.02, D - W);
    const sl = Math.hypot(W, top - low);
    b.tri(key, V(-W, low, D), V(W, low, D), V(0, top, r), [
      [0, 0],
      [2 * W, 0],
      [W, sl],
    ]);
    b.tri(key, V(W, low, -D), V(-W, low, -D), V(0, top, -r), [
      [0, 0],
      [2 * W, 0],
      [W, sl],
    ]);
    b.quad(key, V(W, low, D), V(W, low, -D), V(0, top, -r), V(0, top, r), [
      [0, 0],
      [2 * D, 0],
      [D + r, sl],
      [D - r, sl],
    ]);
    b.quad(key, V(-W, low, -D), V(-W, low, D), V(0, top, r), V(0, top, -r), [
      [0, 0],
      [2 * D, 0],
      [D + r, sl],
      [D - r, sl],
    ]);
    b.box(roofKey, 0, top + 0.02, 0, 0.12, 0.07, 2 * r + 0.1);
  }
  b.box('trim', 0, low - 0.03, D, 2 * W, 0.06, 0.04);
  return top;
}

/** A mansard roof: steep lower slopes up to `h1`, a low hip on top, dormer windows on the front slope. */
function mansardRoof(
  b: Builder,
  w: number,
  d: number,
  y: number,
  roofKey: PaletteKey,
  dormers: number,
): number {
  const o = 0.12;
  const key = tex(roofKey, 'roof');
  const W = w / 2 + o;
  const D = d / 2 + o;
  const h1 = 0.85;
  const W2 = W - 0.38;
  const D2 = D - 0.38;
  const y1 = y + h1;
  const sl = Math.hypot(0.38, h1);
  b.quad(key, V(-W, y, D), V(W, y, D), V(W2, y1, D2), V(-W2, y1, D2), [
    [0, 0],
    [2 * W, 0],
    [W + W2, sl],
    [W - W2, sl],
  ]);
  b.quad(key, V(W, y, -D), V(-W, y, -D), V(-W2, y1, -D2), V(W2, y1, -D2), [
    [0, 0],
    [2 * W, 0],
    [W + W2, sl],
    [W - W2, sl],
  ]);
  b.quad(key, V(W, y, D), V(W, y, -D), V(W2, y1, -D2), V(W2, y1, D2), [
    [0, 0],
    [2 * D, 0],
    [D + D2, sl],
    [D - D2, sl],
  ]);
  b.quad(key, V(-W, y, -D), V(-W, y, D), V(-W2, y1, D2), V(-W2, y1, -D2), [
    [0, 0],
    [2 * D, 0],
    [D + D2, sl],
    [D - D2, sl],
  ]);
  b.box('trim', 0, y - 0.02, 0, 2 * W + 0.04, 0.08, 2 * D + 0.04);
  const top = hipRoof(b, 2 * (W2 - 0.16), 2 * (D2 - 0.16), y1, 0.32, roofKey);
  for (let i = 0; i < dormers; i++) {
    const u = -w / 2 + (w / dormers) * (i + 0.5);
    const zf = D - 0.16;
    b.box('wall5', u, y + 0.42, zf, 0.46, 0.5, 0.36);
    b.box('frame', u, y + 0.42, zf + 0.185, 0.34, 0.38, 0.02);
    b.box('glass', u, y + 0.42, zf + 0.2, 0.26, 0.3, 0.02);
    b.quad(
      tex(roofKey, 'roof'),
      V(u - 0.3, y + 0.66, zf + 0.22),
      V(u, y + 0.9, zf + 0.22),
      V(u, y + 0.9, zf - 0.2),
      V(u - 0.3, y + 0.66, zf - 0.2),
      [
        [0, 0],
        [0.4, 0],
        [0.4, 0.4],
        [0, 0.4],
      ],
    );
    b.quad(
      tex(roofKey, 'roof'),
      V(u, y + 0.9, zf + 0.22),
      V(u + 0.3, y + 0.66, zf + 0.22),
      V(u + 0.3, y + 0.66, zf - 0.2),
      V(u, y + 0.9, zf - 0.2),
      [
        [0, 0],
        [0.4, 0],
        [0.4, 0.4],
        [0, 0.4],
      ],
    );
    b.tri(
      'wall5',
      V(u - 0.23, y + 0.67, zf + 0.18),
      V(u + 0.23, y + 0.67, zf + 0.18),
      V(u, y + 0.86, zf + 0.18),
    );
  }
  return top;
}

/** The styles and their widths live in `@sat/shared` with the rest of the town plan (V26-48). */
export interface StyledHouse {
  style: HouseStyle;
  w: number;
  d: number;
  wall: PaletteKey;
  roof: PaletteKey;
  /** The +z face has a door (the front row); the −z face is never seen. */
  front: boolean;
}

/** A decorative house of `style` in the current frame, footprint centred on 0, ground at y = 0, front = +z. */
export function styledHouse(b: Builder, o: StyledHouse, rng: () => number): { top: number } {
  const { w, d } = o;
  const plinth = () => b.box('stone', 0, 0.09, 0, w + 0.08, 0.18, d + 0.08);
  const body = (h: number, wall: string = o.wall) => {
    plinth();
    b.box(wall, 0, 0.18 + (h - 0.18) / 2, 0, w, h - 0.18, d);
  };
  const corners = (h: number, key: PaletteKey = 'trim') => {
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) b.box(key, (sx * w) / 2, h / 2, (sz * d) / 2, 0.08, h, 0.08);
  };
  const doorAt = (u: number, key: PaletteKey = 'door') => {
    b.box('frame', u, 0.56, d / 2 + 0.015, 0.6, 0.98, 0.05);
    b.box(key, u, 0.54, d / 2 + 0.04, 0.46, 0.88, 0.04);
    b.box('gold', u + 0.14, 0.52, d / 2 + 0.07, 0.04, 0.04, 0.03);
    b.box('stone', u, 0.04, d / 2 + 0.2, 0.76, 0.08, 0.32);
  };
  const row = (
    y: number,
    cols: number,
    door: boolean,
    shutters: PaletteKey | null,
    flowers: number,
  ) => {
    const step = (w - 0.3) / cols;
    const dc = Math.floor(cols / 2);
    for (let c = 0; c < cols; c++) {
      const u = -w / 2 + 0.15 + step * (c + 0.5);
      if (door && c === dc) doorAt(u);
      else windowAt(b, 'front', u, y, d / 2, rng, shutters, rng() < flowers);
    }
  };
  const sides = (floors: number[]) => {
    for (const face of ['left', 'right'] as const) {
      const n = Math.max(1, Math.floor((d - 0.4) / 1.0));
      for (const fy of floors)
        for (let k = 0; k < n; k++)
          windowAt(
            b,
            face,
            -d / 2 + 0.2 + ((d - 0.4) / n) * (k + 0.5),
            fy,
            w / 2,
            rng,
            null,
            false,
          );
    }
  };
  const cols = Math.max(1, Math.floor((w - 0.3) / 0.85));
  switch (o.style) {
    case 'gable': {
      const h = 2.25;
      body(h);
      corners(h);
      b.box('trim', 0, 1.16, 0, w + 0.05, 0.07, d + 0.05);
      gableRoof(b, w, d, h, d * 0.42, o.roof, o.wall, 'x');
      b.box('wall4', w * 0.22, h + 0.7, -d * 0.18, 0.3, 1.2, 0.3);
      b.box('post', w * 0.22, h + 1.32, -d * 0.18, 0.36, 0.06, 0.36);
      row(0.68, cols, o.front, 'hedge', 0);
      row(1.72, cols, false, 'hedge', 0.6);
      sides([0.68, 1.72]);
      return { top: h + d * 0.42 + 0.1 };
    }
    case 'cottage': {
      const h = 1.4;
      body(h);
      corners(h, 'wood');
      const top = hipRoof(b, w, d, h, 0.95, o.roof);
      b.box('stone', -w * 0.25, h + 0.55, 0, 0.28, 1.0, 0.28);
      row(0.72, cols, o.front, 'roof4', 0.9);
      sides([0.72]);
      // a picket fence and a flower strip in front
      if (o.front)
        for (let i = 0; i < 2; i++) {
          const u = (i ? 1 : -1) * (w / 2 - 0.35);
          b.box('frame', u, 0.25, d / 2 + 0.5, 0.5, 0.06, 0.04);
          b.sphere(rng() < 0.5 ? 'flower1' : 'flower4', u, 0.16, d / 2 + 0.36, 0.22, 0.1, 0.1, 6);
        }
      return { top: top + 0.1 };
    }
    case 'narrow': {
      const h = 3.15;
      body(h);
      corners(h);
      for (const y of [1.08, 2.1]) b.box('trim', 0, y, 0, w + 0.05, 0.06, d + 0.05);
      const rh = w * 0.62;
      gableRoof(b, w, d, h, rh, o.roof, o.wall, 'z');
      doorAt(0);
      for (const y of [1.55, 2.6]) {
        windowAt(b, 'front', -w * 0.22, y, d / 2, rng, null, false);
        windowAt(b, 'front', w * 0.22, y, d / 2, rng, null, false);
        // a little iron balcony per floor
        b.box('stone', 0, y - 0.38, d / 2 + 0.16, w - 0.3, 0.05, 0.32);
        for (let i = -3; i <= 3; i++)
          b.box('post', (i * (w - 0.3)) / 6.6, y - 0.22, d / 2 + 0.3, 0.02, 0.28, 0.02);
        b.box('post', 0, y - 0.08, d / 2 + 0.3, w - 0.3, 0.025, 0.025);
      }
      sides([0.6, 1.55, 2.6]);
      return { top: h + rh + 0.1 };
    }
    case 'flat': {
      const h = 2.3;
      body(h);
      b.box('kerb', 0, h + 0.03, 0, w + 0.06, 0.08, d + 0.06);
      // parapet with a balustrade at the front, planters and a parasol on the roof terrace
      for (const [x, z, pw, pd] of [
        [0, -d / 2, w, 0.1],
        [-w / 2, 0, 0.1, d],
        [w / 2, 0, 0.1, d],
      ] as const)
        b.box('wall5', x, h + 0.2, z, pw + 0.06, 0.32, pd + 0.06);
      for (let i = 0; i <= 8; i++)
        b.box('frame', -w / 2 + (w * i) / 8, h + 0.2, d / 2, 0.05, 0.3, 0.05);
      b.box('frame', 0, h + 0.37, d / 2, w + 0.06, 0.05, 0.08);
      b.box('wood', -w / 2 + 0.45, h + 0.17, -d / 2 + 0.4, 0.5, 0.22, 0.3);
      b.sphere('leaf', -w / 2 + 0.45, h + 0.38, -d / 2 + 0.4, 0.28, 0.2, 0.18, 8);
      b.cyl('post', w / 4, h + 0.07, -d * 0.1, 0.025, 0.85, 6);
      b.cone(rng() < 0.5 ? 'flower3' : 'awning', w / 4, h + 0.82, -d * 0.1, 0.55, 0.22, 10);
      // wide modern windows, a glass door
      for (const y of [0.7, 1.7]) {
        const ww = Math.min(1.3, w * 0.42);
        b.box('frame', -w / 4, y, d / 2 + 0.015, ww + 0.08, 0.62, 0.05);
        b.box('glass', -w / 4, y, d / 2 + 0.035, ww, 0.54, 0.03);
        if (y > 1 || !o.front) {
          b.box('frame', w / 4, y, d / 2 + 0.015, ww + 0.08, 0.62, 0.05);
          b.box('glass', w / 4, y, d / 2 + 0.035, ww, 0.54, 0.03);
        }
      }
      if (o.front) {
        b.box('frame', w / 4, 0.56, d / 2 + 0.015, 0.66, 1.0, 0.05);
        b.box('glass', w / 4, 0.54, d / 2 + 0.04, 0.54, 0.9, 0.03);
        b.box('stone', w / 4, 0.04, d / 2 + 0.2, 0.8, 0.08, 0.32);
      }
      sides([0.7, 1.7]);
      return { top: h + 1.0 };
    }
    case 'tower': {
      const h = 2.2;
      body(h);
      corners(h);
      b.box('trim', 0, 1.14, 0, w + 0.05, 0.07, d + 0.05);
      gableRoof(b, w - 0.6, d, h, d * 0.4, o.roof, o.wall, 'x');
      // the round tower on the front-right corner, a cone roof with a finial
      const tx = w / 2 - 0.35;
      const tz = d / 2 - 0.35;
      b.cyl(o.wall, tx, 0.08, tz, 0.55, 3.1, 18);
      b.cyl('trim', tx, 3.1, tz, 0.6, 0.08, 18);
      b.cone(tex(o.roof, 'roof'), tx, 3.18, tz, 0.72, 1.3, 18);
      b.sphere('gold', tx, 4.55, tz, 0.07);
      for (const y of [0.9, 1.9, 2.75]) {
        b.box('frame', tx, y, tz + 0.54, 0.3, 0.42, 0.05);
        b.box('glass', tx, y, tz + 0.56, 0.22, 0.34, 0.03);
      }
      row(0.68, Math.max(1, cols - 1), o.front, null, 0);
      row(1.72, Math.max(1, cols - 1), false, null, 0.5);
      sides([0.68, 1.72]);
      return { top: 4.7 };
    }
    case 'brick': {
      const h = 2.3;
      body(h, tex('brick', 'brick'));
      b.box('stone', 0, h - 0.06, 0, w + 0.1, 0.12, d + 0.1);
      gableRoof(b, w, d, h, d * 0.3, o.roof, 'brick', 'x');
      // ground floor: a shop window under an awning, the door at the right end, a sign board
      if (o.front) {
        const doorU = w / 2 - 0.45;
        doorAt(doorU);
        const x0 = -w / 2 + 0.18;
        const x1 = doorU - 0.42;
        const sw = x1 - x0;
        const cx = (x0 + x1) / 2;
        b.box('frame', cx, 0.62, d / 2 + 0.015, sw + 0.1, 0.74, 0.05);
        b.box('glass', cx, 0.62, d / 2 + 0.035, sw - 0.04, 0.62, 0.03);
        const key: PaletteKey = rng() < 0.5 ? 'roof4' : 'hedge';
        const m = new Matrix4().compose(
          new Vector3(cx, 1.12, d / 2 + 0.24),
          new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.5),
          new Vector3(sw + 0.3, 0.04, 0.56),
        );
        b.add(key, unitBox(), m);
        b.box('wood', cx, 1.42, d / 2 + 0.04, Math.min(sw, 1.3), 0.22, 0.06);
        b.box('gold', cx, 1.42, d / 2 + 0.075, Math.min(sw, 1.3) - 0.14, 0.1, 0.02);
      } else row(0.68, cols, false, null, 0);
      row(1.78, cols, false, null, 0.4);
      sides([0.68, 1.78]);
      return { top: h + d * 0.3 + 0.1 };
    }
    case 'timber': {
      const h = 2.25;
      body(h, 'wall1');
      const T: PaletteKey = 'timber';
      corners(h, T);
      for (const y of [0.2, 1.15, h - 0.04]) b.box(T, 0, y, d / 2 + 0.02, w + 0.02, 0.07, 0.04);
      // posts and braces on the front, the upper floor
      const n = Math.max(2, Math.round(w / 0.75));
      for (let i = 0; i <= n; i++)
        b.box(T, -w / 2 + (w * i) / n, 1.7, d / 2 + 0.025, 0.06, 1.1, 0.04);
      for (let i = 0; i < n; i += 2) {
        const cx = -w / 2 + (w * (i + 0.5)) / n;
        const len = Math.hypot(w / n, 1.0);
        const m = new Matrix4().compose(
          new Vector3(cx, 1.7, d / 2 + 0.03),
          new Quaternion().setFromAxisAngle(
            new Vector3(0, 0, 1),
            (i % 4 ? 1 : -1) * Math.atan2(w / n, 1.0),
          ),
          new Vector3(0.05, len, 0.03),
        );
        b.add(T, unitBox(), m);
      }
      gableRoof(b, w, d, h, d * 0.55, o.roof, 'wall1', 'x');
      row(0.66, cols, o.front, null, 0);
      for (let i = 1; i < n; i += 2)
        windowAt(
          b,
          'front',
          -w / 2 + (w * (i + 0.5)) / n,
          1.72,
          d / 2 + 0.01,
          rng,
          null,
          rng() < 0.5,
        );
      sides([0.66]);
      return { top: h + d * 0.55 + 0.1 };
    }
    case 'villa': {
      const h = 2.1;
      body(h);
      corners(h, 'frame');
      b.box('frame', 0, h - 0.05, 0, w + 0.08, 0.1, d + 0.08);
      const top = hipRoof(b, w, d, h, 0.85, o.roof);
      // the portico: four columns, an entablature and a pediment
      if (o.front) {
        b.box('stone', 0, 0.08, d / 2 + 0.45, 1.6, 0.16, 0.8);
        for (const u of [-0.65, -0.22, 0.22, 0.65])
          b.cyl('frame', u, 0.16, d / 2 + 0.72, 0.07, 1.42, 10);
        b.box('frame', 0, 1.62, d / 2 + 0.45, 1.66, 0.14, 0.82);
        b.tri(
          'wall5',
          V(-0.86, 1.69, d / 2 + 0.86),
          V(0.86, 1.69, d / 2 + 0.86),
          V(0, 2.12, d / 2 + 0.86),
        );
        b.quad(
          tex(o.roof, 'roof'),
          V(-0.9, 1.68, d / 2 + 0.9),
          V(0, 2.16, d / 2 + 0.9),
          V(0, 2.16, d / 2 - 0.05),
          V(-0.9, 1.68, d / 2 - 0.05),
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
        );
        b.quad(
          tex(o.roof, 'roof'),
          V(0, 2.16, d / 2 + 0.9),
          V(0.9, 1.68, d / 2 + 0.9),
          V(0.9, 1.68, d / 2 - 0.05),
          V(0, 2.16, d / 2 - 0.05),
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
        );
        doorAt(0);
        for (const s of [-1, 1]) {
          windowAt(b, 'front', s * (w / 2 - 0.5), 0.75, d / 2, rng, 'roof4', true);
          windowAt(b, 'front', s * (w / 2 - 0.5), 1.62, d / 2, rng, 'roof4', false);
        }
      } else row(0.75, cols, false, 'roof4', 0);
      sides([0.75, 1.62]);
      return { top: top + 0.1 };
    }
    case 'mansard': {
      const h = 1.95;
      body(h);
      corners(h, 'frame');
      b.box('frame', 0, 1.02, 0, w + 0.05, 0.06, d + 0.05);
      const top = mansardRoof(b, w, d, h, o.roof, Math.max(1, cols - 1));
      row(0.62, cols, o.front, 'roof5', 0);
      row(1.5, cols, false, 'roof5', 0.7);
      sides([0.62, 1.5]);
      return { top: top + 0.1 };
    }
  }
}

/* ---------- the six buildings of §7 ---------- */

export interface ItemArt {
  /** Height of the floating name's anchor above the ground. */
  top: number;
  /** 022 V26-57: the §7 checklist features drawn (QA, AC-22.1 – AC-23.3). */
  features?: string[];
  /** 022 V26-57: the parts a tap treats as the building (AC-22.4), by key, in the item's group. */
  parts?: Record<string, Object3D>;
  /**
   * 022 NFR-17 (QA only): the screen box of a §7 checklist feature, in the item's frame as [cx, cy, cz, sx, sy, sz] (centre
   * and size, metres) — no object: it is read by the `qa()` hook under automation.
   */
  featureBoxes?: Record<string, readonly [number, number, number, number, number, number]>;
}

export interface Animated {
  obj: Object3D;
  /** flag / bulb (019); V26-57: swing (lanterns), spin (the milk-tea cup), revolve (a door), flutter (an awning). */
  /** V26-70: sails (the farm windmill's, turning about z). */
  kind: 'flag' | 'bulb' | 'swing' | 'spin' | 'revolve' | 'flutter' | 'sails';
  phase: number;
}

const lockAt = (b: Builder, x: number, y: number, z: number) => {
  b.box('gold', x, y, z, 0.28, 0.24, 0.08);
  b.add(
    'gold',
    template('shackle', () => new TorusGeometry(0.09, 0.025, 6, 14, Math.PI)),
    new Matrix4().makeTranslation(x, y + 0.12, z),
  );
};

/** Draws building `id` into `b` (local frame: centred, front = +z) and adds its animated parts to `group`. */
export function buildItem(
  id: ItemId,
  b: Builder,
  group: Group,
  p: Palette,
  animated: Animated[],
): ItemArt {
  const plan = ITEM_PLANS[id];
  const { w, d } = plan;
  const rng = seeded(id.length * 97 + w * 13);
  const fz = d / 2;
  switch (id) {
    case 'runner': {
      // sports hall: white walls, a blue barrel roof, a red entrance arch; a running track along its east side
      const hw = 3.3;
      const hx = -w / 2 + hw / 2;
      b.box('stone', hx, 0.09, 0, hw + 0.08, 0.18, d + 0.08);
      b.box('wall5', hx, 1.0, 0, hw, 1.8, d);
      b.add(
        tex('roof4', 'roof'),
        template('vault', () =>
          new CylinderGeometry(1, 1, 1, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2),
        ),
        // the template's axis runs along x after rotateZ: length = hall width, rise and half depth
        new Matrix4().compose(
          new Vector3(hx, 1.9, 0),
          tmpQ.identity(),
          new Vector3(hw + 0.2, (d / 2) * 0.8, d / 2 + 0.1),
        ),
      );
      for (let i = 0; i < 4; i++)
        windowAt(
          b,
          'front',
          hx + (i < 2 ? -1 : 1) * (i % 2 ? 1.25 : 0.95) + 0 * i,
          1.35,
          d / 2,
          rng,
          null,
          false,
        );
      b.add(
        'brand',
        template('arch', () => new TorusGeometry(0.62, 0.12, 10, 24, Math.PI)),
        new Matrix4().makeTranslation(hx, 0.62, fz + 0.06),
      );
      b.box('brand', hx - 0.62, 0.32, fz + 0.06, 0.24, 0.62, 0.24);
      b.box('brand', hx + 0.62, 0.32, fz + 0.06, 0.24, 0.62, 0.24);
      b.box('glass', hx, 0.5, fz + 0.02, 0.92, 0.95, 0.04);
      b.box('frame', hx, 0.5, fz + 0.05, 0.04, 0.95, 0.03);
      b.box('gold', hx, 1.66, fz + 0.04, 1.3, 0.22, 0.05);
      // track: red lanes with white lines, a finish arch
      const tx = w / 2 - 0.85;
      b.box('brand', tx, 0.09, 0, 1.5, 0.03, d + 0.2);
      for (const lx of [-0.75, -0.25, 0.25, 0.75])
        b.box('crossing', tx + lx, 0.11, 0, 0.04, 0.01, d + 0.2);
      b.box('crossing', tx, 0.11, fz - 0.25, 1.5, 0.01, 0.08);
      for (const s of [-1, 1]) b.cyl('post', tx + s * 0.8, 0.08, fz - 0.25, 0.05, 1.5, 8);
      b.box('primary', tx, 1.55, fz - 0.25, 1.75, 0.22, 0.08);
      // flags on poles at the west end
      for (const [k, color] of [
        [0, p.brand],
        [1, p.primary],
        [2, p.gold],
      ] as const) {
        const px = -w / 2 + 0.2 + k * 0.25;
        const pz = fz - 0.15 - k * 0.9;
        b.cyl('post', px, 0.08, pz, 0.03, 2.4, 6);
        const flag = new Group();
        const cloth = new Mesh(
          new BoxGeometry(0.46, 0.28, 0.02),
          new MeshLambertMaterial({ color }),
        );
        cloth.position.x = 0.23;
        cloth.castShadow = true;
        flag.add(cloth);
        flag.position.set(px, 2.3, pz);
        group.add(flag);
        animated.push({ obj: flag, kind: 'flag', phase: k * 1.3 });
      }
      return { top: 3.35 };
    }
    case 'quiz': {
      // TV studio: navy block, cyan cornice, a lit board on the front with running bulbs, glass doors
      b.box('stone', 0, 0.09, 0, w + 0.08, 0.18, d + 0.08);
      b.box('navy', 0, 1.2, 0, w, 2.2, d);
      b.box('cyan', 0, 2.36, 0, w + 0.14, 0.14, d + 0.14);
      b.box('navy', 0, 2.5, -0.2, w - 0.6, 0.18, d - 0.8);
      b.box('gold', 0, 1.62, fz + 0.04, 2.6, 0.78, 0.06);
      b.box('board', 0, 1.62, fz + 0.08, 2.42, 0.62, 0.04);
      b.box('flat:cyan', 0, 1.62, fz + 0.105, 1.6, 0.08, 0.01);
      b.box('flat:lamp', -0.55, 1.62, fz + 0.105, 0.18, 0.3, 0.01);
      b.box('flat:lamp', 0.55, 1.62, fz + 0.105, 0.18, 0.3, 0.01);
      b.box('frame', 0, 0.55, fz + 0.015, 1.3, 0.95, 0.05);
      b.box('flat:lamp', 0, 0.55, fz + 0.03, 1.18, 0.85, 0.03);
      b.box('navy', 0, 0.55, fz + 0.05, 0.05, 0.85, 0.02);
      for (const s of [-1, 1]) {
        windowAt(b, 'front', s * 1.45, 0.75, fz, rng, null, false);
        b.cyl('post', s * 1.5, 2.43, -0.6, 0.08, 0.3, 8);
        b.cone('flat:lamp', s * 1.5, 2.73, -0.6, 0.14, 0.22, 10);
      }
      const bulb = new MeshBasicMaterial({ color: p.lamp });
      for (let i = 0; i < 9; i++) {
        const m = new Mesh(new SphereGeometry(0.05, 8, 6), bulb);
        m.position.set(-1.25 + i * (2.5 / 8), 2.05, fz + 0.09);
        group.add(m);
        animated.push({ obj: m, kind: 'bulb', phase: i });
      }
      return { top: 3.0 };
    }
    case 'store': {
      // shop: peach walls, red tiled roof, striped awning, a display window with outfits, a hanging cart sign
      house(
        b,
        {
          w,
          d,
          h: 1.9,
          wall: 'wall2',
          roof: 'roof1',
          ridge: 'x',
          door: true,
          shop: true,
          chimney: true,
          balcony: false,
          shutters: null,
        },
        rng,
      );
      const items: PaletteKey[] = ['brand', 'cyan', 'gold', 'flower1'];
      items.forEach((c, i) => {
        const x = -w / 2 + 0.55 + i * 0.4;
        b.sphere('wall5', x, 0.98, fz - 0.12, 0.08);
        b.cone(c, x, 0.42, fz - 0.12, 0.16, 0.48, 10);
      });
      b.box('post', w / 2 - 0.2, 1.62, fz + 0.24, 0.04, 0.04, 0.5);
      b.add(
        'gold',
        unitCyl(24),
        new Matrix4().compose(
          new Vector3(w / 2 - 0.2, 1.38, fz + 0.45),
          new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2),
          new Vector3(0.24, 0.05, 0.24),
        ),
      );
      b.box('post', w / 2 - 0.2, 1.4, fz + 0.48, 0.2, 0.08, 0.02);
      for (const s of [-1, 1])
        b.cyl('post', w / 2 - 0.2 + s * 0.06, 1.28, fz + 0.48, 0.025, 0.02, 8);
      return { top: 3.1 };
    }
    case 'soon1': {
      // corner house with a purple roof and a little turret; door shut with a lock
      house(
        b,
        {
          w,
          d,
          h: 2.3,
          wall: 'wall3',
          roof: 'roofPurple',
          ridge: 'x',
          door: true,
          shop: false,
          chimney: false,
          balcony: true,
          shutters: 'roofPurple',
        },
        rng,
      );
      b.cyl('wall3', w / 2 - 0.3, 0.075, fz - 0.3, 0.42, 2.9, 16);
      b.cone(tex('roofPurple', 'roof'), w / 2 - 0.3, 2.97, fz - 0.3, 0.55, 1.1, 16);
      windowAt(b, 'front', w / 2 - 0.3, 2.1, fz - 0.3 + 0.42 - 0.01, rng, null, false);
      const doorX =
        -w / 2 +
        0.15 +
        ((w - 0.3) / Math.max(1, Math.floor((w - 0.3) / 0.85))) *
          (Math.floor(Math.max(1, Math.floor((w - 0.3) / 0.85)) / 2) + 0.5);
      for (let i = 0; i < 2; i++)
        b.box('wood', doorX, 0.35 + i * 0.35, fz + 0.08, 0.62, 0.08, 0.03);
      lockAt(b, doorX, 0.55, fz + 0.12);
      return { top: 4.2 };
    }
    case 'soon2': {
      // building under construction: grey ground floor, bare frame above, scaffolding with planks, a fence with a lock
      b.box('stone', 0, 0.09, 0, w + 0.08, 0.18, d + 0.08);
      b.box('stone', 0, 0.75, 0, w, 1.3, d);
      for (let i = 0; i < 3; i++) windowAt(b, 'front', -1.2 + i * 1.2, 0.8, fz, rng, null, false);
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          b.box('kerb', (sx * (w - 0.2)) / 2, 2.1, (sz * (d - 0.2)) / 2, 0.16, 1.4, 0.16);
      b.box('kerb', 0, 2.75, 0, w, 0.12, d);
      b.box('kerb', 0, 1.42, 0, w, 0.1, d);
      for (let i = 0; i < 5; i++)
        b.cyl('wood', -w / 2 + 0.1 + i * ((w - 0.2) / 4), 0.075, fz + 0.35, 0.03, 3.0, 6);
      for (const y of [1.0, 2.0, 2.9]) {
        b.box('wood', 0, y, fz + 0.35, w + 0.1, 0.05, 0.3);
        b.box('post', 0, y + 0.35, fz + 0.48, w + 0.1, 0.03, 0.03);
      }
      // a crane arm
      b.box('flower2', w / 2 - 0.4, 2.0, -d / 2 + 0.4, 0.14, 4.0, 0.14);
      b.box('flower2', w / 2 - 1.2, 3.95, -d / 2 + 0.4, 2.4, 0.12, 0.12);
      b.cyl('post', w / 2 - 2.2, 3.2, -d / 2 + 0.4, 0.01, 0.75, 4);
      b.box('post', w / 2 - 2.2, 3.15, -d / 2 + 0.4, 0.2, 0.1, 0.2);
      // fence with stripes and a lock
      for (let i = 0; i < 6; i++)
        b.box(
          i % 2 ? 'crossing' : 'brand',
          -w / 2 + 0.35 + i * ((w - 0.7) / 5),
          0.35,
          fz + 0.62,
          (w - 0.7) / 5,
          0.5,
          0.04,
        );
      lockAt(b, 0, 0.42, fz + 0.66);
      return { top: 4.25 };
    }
    case 'soon3': {
      // closed shop: cream walls, dark red roof, a grey rolling shutter with ribs and a lock
      house(
        b,
        {
          w,
          d,
          h: 2.25,
          wall: 'wall1',
          roof: 'roof2',
          ridge: 'z',
          door: false,
          shop: false,
          chimney: true,
          balcony: false,
          shutters: 'trim',
        },
        rng,
      );
      b.box('kerb', 0, 0.62, fz + 0.03, w - 0.7, 1.08, 0.05);
      for (let i = 0; i < 9; i++)
        b.box('stone', 0, 0.14 + i * 0.12, fz + 0.06, w - 0.72, 0.03, 0.02);
      b.box('trim', 0, 1.25, fz + 0.06, w - 0.6, 0.16, 0.1);
      lockAt(b, 0, 0.18, fz + 0.1);
      b.box('wood', 0, 1.55, fz + 0.05, 1.6, 0.26, 0.06);
      return { top: 3.85 };
    }
    default:
      return buildTopicShop(id, b, w, d, fz, rng);
  }
}

/**
 * 022 AC-2.1 — the 8 topic buildings of Phố giao tiếp: a shop of its own colours with an awning and a signboard, and one
 * prop that tells the place (lanterns, a balcony storey, fruit crates, a giant cup, a metro sign, a green cross, columns
 * and a mailbox, a station clock).
 */
function buildTopicShop(
  id: ItemId,
  b: Builder,
  w: number,
  d: number,
  fz: number,
  rng: () => number,
): ItemArt {
  const look: Record<string, { wall: PaletteKey; roof: PaletteKey; h: number; balcony?: boolean }> =
    {
      conv1: { wall: 'wall1', roof: 'roof1', h: 1.9 },
      conv2: { wall: 'wall6', roof: 'roof4', h: 2.7, balcony: true },
      conv3: { wall: 'wall3', roof: 'roof3', h: 1.9 },
      conv4: { wall: 'wall7', roof: 'roof2', h: 1.9 },
      conv5: { wall: 'wall2', roof: 'roof5', h: 2.0 },
      conv6: { wall: 'wall5', roof: 'roof4', h: 2.2 },
      conv7: { wall: 'wall1', roof: 'roof5', h: 2.2 },
      airport: { wall: 'wall6', roof: 'roof4', h: 2.3 },
      station: { wall: 'wall4', roof: 'roof3', h: 2.3 },
    };
  const o = look[id] ?? { wall: 'wall1' as PaletteKey, roof: 'roof1' as PaletteKey, h: 1.9 };
  const { top } = house(
    b,
    {
      w,
      d,
      h: o.h,
      wall: o.wall,
      roof: o.roof,
      ridge: 'x',
      door: true,
      shop: true,
      chimney: false,
      balcony: o.balcony ?? false,
      shutters: null,
    },
    rng,
  );
  // the signboard over the door
  b.box('board', 0, o.h - 0.32, fz + 0.06, w * 0.62, 0.3, 0.05);
  b.box('gold', 0, o.h - 0.32, fz + 0.04, w * 0.62 + 0.06, 0.36, 0.03);
  const side = w / 2 - 0.22;
  switch (id) {
    case 'conv1':
      for (const s of [-1, 1]) {
        b.cyl('gold', s * side, 1.3, fz + 0.3, 0.05, 0.04, 10);
        b.sphere('brand', s * side, 1.18, fz + 0.3, 0.12);
      }
      break;
    case 'conv3':
      for (let i = 0; i < 3; i++) {
        const x = -w / 2 + 0.45 + i * 0.32;
        b.box('wood', x, 0.14, fz + 0.32, 0.28, 0.2, 0.26);
        b.sphere(i % 2 ? 'flower1' : 'gold', x, 0.28, fz + 0.32, 0.08);
      }
      break;
    case 'conv4':
      b.cyl('awning2', 0, top - 0.1, 0, 0.32, 0.62, 16);
      b.cyl('brand', 0, top + 0.52, 0, 0.36, 0.08, 16);
      b.box('post', 0.12, top + 0.75, 0, 0.04, 0.42, 0.04);
      break;
    case 'conv5':
      b.box('cyan', side, 1.6, fz + 0.3, 0.36, 0.36, 0.05);
      b.box('awning2', side, 1.6, fz + 0.33, 0.18, 0.04, 0.02);
      b.box('post', side, 0.8, fz + 0.3, 0.05, 1.6, 0.05);
      break;
    case 'conv6':
      b.box('leaf', 0, o.h + 0.25, fz + 0.02, 0.16, 0.5, 0.06);
      b.box('leaf', 0, o.h + 0.25, fz + 0.02, 0.5, 0.16, 0.06);
      break;
    case 'conv7':
      for (const s of [-1, 1])
        b.cyl('stone', s * (w / 2 - 0.35), 0, fz + 0.18, 0.08, o.h - 0.4, 10);
      b.box('leaf', side + 0.05, 0.35, fz + 0.32, 0.26, 0.7, 0.24);
      break;
    default:
      break;
  }
  return { top: top + (id === 'conv4' ? 0.8 : id === 'conv6' ? 0.6 : 0.15) };
}

/** Fresh materials for one material key of the batches. */
export function materialFor(key: string, p: Palette, t: Textures): Material {
  if (key === 'ground') return new MeshLambertMaterial({ color: p.grass2 });
  if (key.startsWith('ground:')) return new MeshLambertMaterial({ color: groundColour(key, p) });
  if (key.startsWith('flat:')) {
    const color = p[key.slice(5) as PaletteKey] ?? p.lamp;
    return new MeshBasicMaterial({ color });
  }
  const [color, map] = key.split('@') as [string, string | undefined];
  const c = p[color as PaletteKey] ?? p.stone;
  const texture =
    map === 'cobble'
      ? t.cobble
      : map === 'paving'
        ? t.paving
        : map === 'roof'
          ? t.roof
          : map === 'grass'
            ? t.grass
            : map === 'brick'
              ? t.brick
              : map === 'tiles'
                ? t.tiles
                : null;
  const m = new MeshLambertMaterial({ color: c, map: texture ?? null });
  if (key === 'water') m.side = DoubleSide;
  return m;
}
