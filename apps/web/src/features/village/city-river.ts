/**
 * V26-107 (owner 2026-12-09: «Vẽ thêm map trên phần còn trống của ngoại ô … đồi núi … con sông … bản làng») — the
 * empty land of the east outskirts: far hills and mountains beyond the forest belt north of the map (three ridges, the
 * farther the paler, low-poly facets), a river that comes down from a lake in the mountains, runs along the outside of
 * the belt, through the valley north of the dairy farm and on south through the forest east of it, and the riverside
 * village ("bản làng") of small log houses like the farm's on both banks — vegetable plots, haystacks, bamboo, a water
 * wheel, a jetty with a moored boat, a wooden bridge carrying the village path. Where everything stands comes from
 * `@sat/shared` (`HILLS`, `RIVER`, `RIVER_BRIDGE`, `VILLAGE` — the plan the walk keeps clear of). Static primitives into
 * the town's batch builder (built in the S26 worker, V26-99); only the water surface is a mesh of its own, shimmering
 * with the pond's water material (still under reduced motion). No textures, no model files.
 */
import {
  BufferGeometry,
  Float32BufferAttribute,
  type Material,
  Matrix4,
  Mesh,
  Quaternion,
  Vector3,
} from 'three';
import {
  FOREST_DEPTH,
  HILLS,
  MAP,
  RIVER,
  RIVER_BRIDGE,
  VILLAGE,
  type RiverPoint,
  seeded,
} from '@sat/shared';
import { type Builder, tex, unitBox } from './city-art';
import { cabin } from './city-farm';

const IDENTITY = new Matrix4();
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The outer edge of the forest belt north of the map: the hills rise beyond it. */
const FOOT = MAP.z0 - FOREST_DEPTH;
/** The water surface above the ground inside the map; the bridge's deck (the chibi walks on it — `groundHeight`). */
export const RIVER_WATER_Y = 0.03;
export const RIVER_DECK_Y = 0.16;

/* ---------- the river's centre line: nearest point, bed height ---------- */

/** Height of the river's bed at a centre-line point: 0 by the belt and in the map, rising up into the mountains. */
const bedAt = (p: RiverPoint) => Math.max(0, FOOT - 6 - p.z) * 0.075;

/** Buckets of river segments (8 × 8 units, each segment in every bucket within `REACH` of it). */
const BUCKET = 8;
const REACH = 18;
const buckets = new Map<number, number[]>();
const bucketKey = (i: number, j: number) => (i + 4096) * 8192 + (j + 4096);
for (let s = 1; s < RIVER.length; s++) {
  const a = RIVER[s - 1];
  const b = RIVER[s];
  if (!a || !b) continue;
  const i0 = Math.floor((Math.min(a.x, b.x) - REACH) / BUCKET);
  const i1 = Math.floor((Math.max(a.x, b.x) + REACH) / BUCKET);
  const j0 = Math.floor((Math.min(a.z, b.z) - REACH) / BUCKET);
  const j1 = Math.floor((Math.max(a.z, b.z) + REACH) / BUCKET);
  for (let i = i0; i <= i1; i++)
    for (let j = j0; j <= j1; j++) {
      const k = bucketKey(i, j);
      const list = buckets.get(k);
      if (list) list.push(s);
      else buckets.set(k, [s]);
    }
}

/** The nearest point of the river's centre line within `REACH`: its distance, half width and bed height (or null). */
export function riverNear(x: number, z: number): { d: number; h: number; bed: number } | null {
  const list = buckets.get(bucketKey(Math.floor(x / BUCKET), Math.floor(z / BUCKET)));
  if (!list) return null;
  let best: { d: number; h: number; bed: number } | null = null;
  for (const s of list) {
    const a = RIVER[s - 1];
    const b = RIVER[s];
    if (!a || !b) continue;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len2 = dx * dx + dz * dz;
    const t = len2 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / len2)) : 0;
    const d = Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t));
    if (!best || d < best.d)
      best = { d, h: a.h + (b.h - a.h) * t, bed: bedAt(a) + (bedAt(b) - bedAt(a)) * t };
  }
  return best;
}

/* ---------- the hills (a backdrop beyond the belt) ---------- */

/** Colour layer of the terrain: 0 = the forest floor at the foot, 1 near ridge / river meadow, 2 middle ridge, 3 far. */
type Layer = 0 | 1 | 2 | 3;
const LAYER_KEYS = ['ground:pine', 'ground:hill1', 'ground:hill2', 'ground:hill3'] as const;

/** The terrain beyond the belt north of the map (0 elsewhere): its height and colour layer, the river's valley carved in. */
export function hillAt(x: number, z: number): { h: number; layer: Layer } {
  const d = FOOT - z;
  if (d <= 0) return { h: 0, layer: 0 };
  const near =
    4.5 +
    2.6 * Math.sin(x * 0.11 + 0.8) +
    2.0 * Math.sin(x * 0.23 - z * 0.17) +
    1.4 * Math.sin(z * 0.29 + x * 0.05);
  const mid =
    smooth(22, 50, d) * (13 + 5 * Math.sin(x * 0.055 + 1.9) + 3 * Math.sin(x * 0.13 + z * 0.09));
  const far =
    smooth(50, 105, d) *
    (26 +
      10 * Math.sin(x * 0.031 - 0.6) +
      6 * Math.sin(x * 0.083 + z * 0.047) +
      4 * Math.abs(Math.sin(x * 0.19 + z * 0.11)));
  let h = near;
  let layer: Layer = 1;
  if (mid > h) {
    h = mid;
    layer = 2;
  }
  if (far > h) {
    h = far;
    layer = 3;
  }
  h = Math.max(0, h * smooth(6, 20, d));
  if (h < 0.35) layer = 0;
  // the river's valley: flat a little below the water near the river, rising back to the hills
  const r = riverNear(x, z);
  if (r && r.d < REACH) {
    const w = smooth(5.5, 16, r.d);
    const floor = r.bed - 0.3;
    h = Math.max(0, floor + (h - floor) * w);
    if (w < 0.5) layer = r.bed > 0.2 || h > 0.2 ? 1 : 0;
  }
  return { h, layer };
}

/** Whether (x, z) is inside the drawn hills: beyond the belt, within the part of the backdrop a window can show. */
const inHills = (x: number, z: number) =>
  z <= FOOT + 1e-6 &&
  z >= HILLS.z0 &&
  x >= HILLS.x0 &&
  x <= HILLS.x1 &&
  x + z >= -260 &&
  x - z <= 620;

/** Rows of the terrain: finer near the belt, coarser far away. */
function hillRows(): number[] {
  const rows: number[] = [];
  for (let z = FOOT; z >= HILLS.z0;) {
    rows.push(z);
    const d = FOOT - z;
    z -= d < 30 ? 2.5 : d < 60 ? 4 : d < 130 ? 7 : 12;
  }
  return rows;
}

/** The hills: a low-poly height field (flat facets) in four colour layers, no shadows cast. */
function buildHills(b: Builder): void {
  const step = 5;
  const rows = hillRows();
  const cols: number[] = [];
  for (let x = HILLS.x0; x <= HILLS.x1 + 1e-6; x += step) cols.push(x);
  const height = rows.map((z) => cols.map((x) => hillAt(x, z).h));
  const layers: number[][] = [[], [], [], []];
  const v = (i: number, j: number): [number, number, number] => [
    cols[i] ?? 0,
    height[j]?.[i] ?? 0,
    rows[j] ?? 0,
  ];
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i + 1 < cols.length; i++) {
      const x0 = cols[i] ?? 0;
      const z0 = rows[j] ?? 0;
      const x1 = cols[i + 1] ?? 0;
      const z1 = rows[j + 1] ?? 0;
      if (!inHills(x0, z0) && !inHills(x1, z1) && !inHills(x0, z1) && !inHills(x1, z0)) continue;
      // two triangles, the diagonal alternating for a less regular look; each coloured by its centre
      const a = v(i, j);
      const bb = v(i + 1, j);
      const c = v(i + 1, j + 1);
      const d = v(i, j + 1);
      // (wound counter-clockwise seen from above: the faces point up)
      const tris = (i + j) % 2 ? [a, bb, c, a, c, d] : [a, bb, d, bb, c, d];
      for (let t = 0; t < 6; t += 3) {
        const p = tris[t];
        const q = tris[t + 1];
        const r = tris[t + 2];
        if (!p || !q || !r) continue;
        const layer = hillAt((p[0] + q[0] + r[0]) / 3, (p[2] + q[2] + r[2]) / 3).layer;
        layers[layer]?.push(...p, ...q, ...r);
      }
    }
  layers.forEach((pos, k) => {
    if (!pos.length) return;
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    b.add(LAYER_KEYS[k] ?? 'ground:hill1', g, IDENTITY);
    g.dispose();
  });
}

/* ---------- the river: banks, stones, reeds, the water surface ---------- */

/** The river's centre line with its unit normal (to the left of the flow) and the height of its ground there. */
const COURSE = RIVER.map((p, i) => {
  const a = RIVER[Math.max(0, i - 1)] ?? p;
  const c = RIVER[Math.min(RIVER.length - 1, i + 1)] ?? p;
  const tx = c.x - a.x;
  const tz = c.z - a.z;
  const len = Math.hypot(tx, tz) || 1;
  const inMap = p.x >= MAP.x0 && p.x <= MAP.x1 && p.z >= MAP.z0 && p.z <= MAP.z1;
  return { ...p, nx: tz / len, nz: -tx / len, y: bedAt(p), inMap };
});

/** A ribbon along the river (`from` … `to` of the centre line), `w(i)` its half width, at `y(i)` above the ground. */
function ribbon(
  w: (i: number) => number,
  y: (i: number) => number,
  keep: (i: number) => boolean = () => true,
): BufferGeometry | null {
  const pos: number[] = [];
  const idx: number[] = [];
  let open = -1;
  COURSE.forEach((p, i) => {
    if (!keep(i)) {
      open = -1;
      return;
    }
    const hw = w(i);
    const yy = p.y + y(i);
    const base = pos.length / 3;
    pos.push(p.x + p.nx * hw, yy, p.z + p.nz * hw, p.x - p.nx * hw, yy, p.z - p.nz * hw);
    // (the left edge is at +normal: this winding faces up)
    if (open >= 0) idx.push(open, open + 1, base, open + 1, base + 1, base);
    open = base;
  });
  if (!idx.length) return null;
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute(
    'normal',
    new Float32BufferAttribute(
      pos.map((_, k) => (k % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setIndex(idx);
  return g;
}

function addRibbon(b: Builder, key: string, g: BufferGeometry | null, uvWorld = 0): void {
  if (!g) return;
  b.add(key, g, IDENTITY, uvWorld);
  g.dispose();
}

/** The banks (a meadow outside the map, sand at the water's edge), stones and reeds along them. */
function buildBanks(b: Builder, rng: () => number): void {
  addRibbon(
    b,
    'ground:hill1',
    ribbon(
      (i) =>
        (COURSE[i]?.h ?? 1) +
        (COURSE[i]?.inMap ? 0 : COURSE[i] && (COURSE[i]?.x ?? 0) > MAP.x1 ? 1.0 : 2.6),
      () => 0.008,
      // only by the forest belt (in the mountains the valley's own slopes are green)
      (i) => !COURSE[i]?.inMap && (COURSE[i]?.y ?? 0) === 0,
    ),
  );
  addRibbon(
    b,
    tex('court', 'paving'),
    ribbon(
      (i) => (COURSE[i]?.h ?? 1) + 0.38,
      () => 0.014,
    ),
    0.5,
  );
  // stones and reeds on the banks (not in the far mountains)
  COURSE.forEach((p, i) => {
    if (p.z < FOOT - 30 || i % 2) return;
    for (const s of [-1, 1]) {
      if (rng() < 0.45) continue;
      const off = p.h + 0.25 + rng() * 0.25;
      const x = p.x + s * p.nx * off;
      const z = p.z + s * p.nz * off;
      // never on the bridge's deck
      if (
        Math.abs(x - RIVER_BRIDGE.x) < RIVER_BRIDGE.half + 0.6 &&
        Math.abs(z - RIVER_BRIDGE.z) < RIVER_BRIDGE.len + 0.6
      )
        continue;
      if (rng() < 0.55) b.sphere('stone', x, p.y + 0.04, z, 0.16 + rng() * 0.12, 0.09, 0.14, 6);
      else
        for (let k = 0; k < 4; k++)
          b.cone(
            k % 2 ? 'leaf' : 'hedge',
            x + (rng() - 0.5) * 0.3,
            p.y,
            z + (rng() - 0.5) * 0.3,
            0.05,
            0.45 + rng() * 0.35,
            4,
          );
    }
  });
}

/** The water surface (one mesh with the scene's water material: it shimmers like the pond's), the mountain lake. */
export function riverWaterMeshes(material: Material): Mesh[] {
  const out: Mesh[] = [];
  const g = ribbon(
    (i) => COURSE[i]?.h ?? 1,
    (i) => ((COURSE[i]?.y ?? 0) > 0 ? 0.05 : RIVER_WATER_Y),
  );
  if (g) {
    const m = new Mesh(g, material);
    m.receiveShadow = true;
    out.push(m);
  }
  const src = COURSE[0];
  if (src) {
    const lake = new BufferGeometry();
    const pos: number[] = [];
    const n = 20;
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2;
      const a1 = ((k + 1) / n) * Math.PI * 2;
      const r0 = 3.2 + Math.sin(a0 * 3) * 0.6;
      const r1 = 3.2 + Math.sin(a1 * 3) * 0.6;
      pos.push(
        src.x,
        src.y + 0.05,
        src.z,
        src.x + Math.cos(a1) * r1,
        src.y + 0.05,
        src.z + Math.sin(a1) * r1,
        src.x + Math.cos(a0) * r0,
        src.y + 0.05,
        src.z + Math.sin(a0) * r0,
      );
    }
    lake.setAttribute('position', new Float32BufferAttribute(pos, 3));
    lake.computeVertexNormals();
    out.push(new Mesh(lake, material));
  }
  return out;
}

/** True within `margin` of the river's water (trees and decoration keep off it). */
export function nearRiver(x: number, z: number, margin: number): boolean {
  const r = riverNear(x, z);
  return !!r && r.d < r.h + margin;
}

/* ---------- the bridge, the water wheel, the jetty and the boat ---------- */

/** A box turned about x (in the current frame). */
function boxX(
  b: Builder,
  key: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  ax: number,
): void {
  b.add(
    key,
    unitBox(),
    new Matrix4().compose(
      new Vector3(x, y, z),
      new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), ax),
      new Vector3(w, h, d),
    ),
  );
}

/** The wooden footbridge of the village path: stringers, planks, posts and two hand rails. */
function bridge(b: Builder): void {
  const { x, z, half, len } = RIVER_BRIDGE;
  const top = RIVER_DECK_Y;
  for (const s of [-1, 1]) b.box('trunk', x + s * (half - 0.15), top - 0.1, z, 0.14, 0.12, 2 * len);
  for (let u = -len + 0.14; u <= len - 0.1; u += 0.28)
    b.box('wood', x, top - 0.02, z + u, 2 * half, 0.04, 0.24);
  // piles in the water and on the banks, posts and the rails
  for (const u of [-len + 0.15, -0.9, 0.9, len - 0.15])
    for (const s of [-1, 1]) {
      b.box('trunk', x + s * (half - 0.08), -0.2, z + u, 0.12, top + 0.2, 0.12);
      b.box('wood', x + s * (half - 0.04), top + 0.25, z + u, 0.07, 0.5, 0.07);
    }
  for (const s of [-1, 1]) {
    b.box('wood', x + s * (half - 0.04), top + 0.48, z, 0.06, 0.06, 2 * len - 0.2);
    b.box('wood', x + s * (half - 0.04), top + 0.26, z, 0.04, 0.04, 2 * len - 0.2);
  }
}

/** The water wheel ("guồng nước") on the bend's west bank: a frame on the bank, the wheel turning in the stream's plane. */
function waterWheel(b: Builder): void {
  const w = VILLAGE.wheel;
  const cx = w.x + 0.85;
  const cy = 0.75;
  const r = 1.05;
  // two posts on the bank carry the axle (along x), a bamboo trough leads to the bank
  for (const dz of [-0.35, 0.35]) b.box('trunk', w.x, cy / 2, w.z + dz, 0.12, cy + 0.1, 0.12);
  b.add(
    'trunk',
    unitBox(),
    new Matrix4().compose(
      new Vector3(cx - 0.4, cy, w.z),
      new Quaternion(),
      new Vector3(1.0, 0.1, 0.1),
    ),
  );
  b.push(cx, cy, w.z);
  const n = 12;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    // the rim (a chord per segment) and the spokes, in the y–z plane, two rings 0.3 apart
    const chord = 2 * r * Math.sin(Math.PI / n);
    for (const dx of [-0.15, 0.15]) {
      boxX(
        b,
        'wood',
        dx,
        Math.sin(a + Math.PI / n) * r,
        Math.cos(a + Math.PI / n) * r,
        0.05,
        0.06,
        chord,
        -(a + Math.PI / n),
      );
      boxX(b, 'trunk', dx, (Math.sin(a) * r) / 2, (Math.cos(a) * r) / 2, 0.04, 0.04, r, -a);
    }
    // the paddles / bamboo tubes across the rims
    boxX(b, 'leaf', 0, Math.sin(a) * (r + 0.05), Math.cos(a) * (r + 0.05), 0.42, 0.18, 0.05, -a);
  }
  b.cyl('trunk', 0, -0.06, 0, 0.12, 0.12, 8);
  b.pop();
  // the trough from the wheel's top to the bank
  b.box('leaf2', (w.x + cx) / 2 - 0.3, cy + r + 0.05, w.z, 1.6, 0.08, 0.14);
}

function jettyAndBoat(b: Builder, rng: () => number): void {
  const j = VILLAGE.jetty;
  for (let u = -j.d / 2 + 0.12; u <= j.d / 2 - 0.1; u += 0.24)
    b.box('wood', j.x, 0.12, j.z + u, j.w, 0.04, 0.2);
  for (const s of [-1, 1])
    for (const u of [-j.d / 2 + 0.15, 0, j.d / 2 - 0.15])
      b.box('trunk', j.x + s * (j.w / 2 - 0.08), -0.05, j.z + u, 0.1, 0.4, 0.1);
  // the boat ("thuyền"), along the flow: a dark hull, a lighter inside, a woven bamboo canopy, an oar
  const bt = VILLAGE.boat;
  b.push(bt.x, RIVER_WATER_Y, bt.z, Math.PI / 2);
  b.sphere('timber', 0, 0.04, 0, 0.42, 0.22, bt.len / 2, 12);
  b.sphere('wood', 0, 0.09, 0, 0.34, 0.14, bt.len / 2 - 0.12, 12);
  b.box('wood', 0, 0.16, 0.4, 0.62, 0.03, 0.12);
  b.add(
    'wall3',
    unitBox(),
    new Matrix4().compose(
      new Vector3(0, 0.36, -0.15),
      new Quaternion(),
      new Vector3(0.66, 0.05, 0.8),
    ),
  );
  for (const s of [-1, 1])
    b.add(
      'wall3',
      unitBox(),
      new Matrix4().compose(
        new Vector3(s * 0.3, 0.26, -0.15),
        new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), s * 0.5),
        new Vector3(0.05, 0.26, 0.8),
      ),
    );
  b.add(
    'trunk',
    unitBox(),
    new Matrix4().compose(
      new Vector3(0.36, 0.22, 0.75),
      new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.35 + rng() * 0.1),
      new Vector3(0.04, 0.04, 1.3),
    ),
  );
  b.pop();
}

/* ---------- the village ---------- */

const ROOFS = [
  tex('roof3', 'roof'),
  tex('roof1', 'roof'),
  tex('roof4', 'roof'),
  tex('roof2', 'roof'),
];

function plot(
  b: Builder,
  p: { x: number; z: number; w: number; d: number },
  rng: () => number,
): void {
  // tilled soil, rows of vegetables, a low fence of posts and two rails round it
  b.box('roof3', p.x, 0.03, p.z, p.w - 0.16, 0.06, p.d - 0.16);
  const along = p.w >= p.d;
  const n = Math.floor(((along ? p.d : p.w) - 0.4) / 0.38);
  for (let k = 0; k < n; k++) {
    const off = -((n - 1) * 0.38) / 2 + k * 0.38;
    const len = (along ? p.w : p.d) - 0.5;
    for (let u = -len / 2; u <= len / 2; u += 0.32) {
      const x = p.x + (along ? u : off);
      const z = p.z + (along ? off : u);
      if (k % 2) b.sphere('leaf2', x, 0.1, z, 0.12, 0.08, 0.12, 6);
      else b.cone('leaf', x, 0.05, z, 0.09, 0.22 + rng() * 0.1, 5);
    }
  }
  const x0 = p.x - p.w / 2 + 0.04;
  const x1 = p.x + p.w / 2 - 0.04;
  const z0 = p.z - p.d / 2 + 0.04;
  const z1 = p.z + p.d / 2 - 0.04;
  for (const [ax, az, bx, bz] of [
    [x0, z0, x1, z0],
    [x1, z0, x1, z1],
    [x1, z1, x0, z1],
    [x0, z1, x0, z0],
  ] as const) {
    const len = Math.hypot(bx - ax, bz - az);
    const ry = Math.atan2(bx - ax, bz - az);
    for (const y of [0.25, 0.45])
      b.box('timber', (ax + bx) / 2, y, (az + bz) / 2, 0.035, 0.04, len, ry);
    const posts = Math.max(1, Math.round(len / 0.6));
    for (let k = 0; k <= posts; k++)
      b.box(
        'wood',
        ax + ((bx - ax) * k) / posts,
        0.27,
        az + ((bz - az) * k) / posts,
        0.06,
        0.54,
        0.06,
      );
  }
}

function haystack(b: Builder, d: { x: number; z: number; r: number }): void {
  b.cyl('wall3', d.x, 0, d.z, d.r * 0.9, 0.45, 10);
  b.cone(tex('wall3', 'grass'), d.x, 0.45, d.z, d.r, 0.8, 10);
  b.cyl('trunk', d.x, 1.1, d.z, 0.03, 0.35, 5);
}

function bamboo(b: Builder, d: { x: number; z: number; r: number }, rng: () => number): void {
  for (let k = 0; k < 9; k++) {
    const a = rng() * Math.PI * 2;
    const rr = rng() * d.r * 0.8;
    const x = d.x + Math.cos(a) * rr;
    const z = d.z + Math.sin(a) * rr;
    const h = 2.4 + rng() * 1.2;
    b.cyl(k % 3 ? 'leaf' : 'hedge', x, 0, z, 0.035, h, 5);
    b.sphere(
      k % 2 ? 'leaf2' : 'leaf',
      x + Math.cos(a) * 0.2,
      h - 0.15,
      z + Math.sin(a) * 0.2,
      0.4,
      0.3,
      0.4,
      6,
    );
  }
}

/** The riverside village: paths, houses, plots, haystacks, bamboo (its trees are part of the town's decor). */
function buildVillage(b: Builder, rng: () => number): void {
  for (const p of VILLAGE.paths)
    b.box(tex('court', 'paving'), p.x, 0.004, p.z, p.w, 0.004, p.d, 0, 0.5);
  VILLAGE.houses.forEach((h, i) => {
    b.push(h.x, 0, h.z, (h.turn * Math.PI) / 2);
    cabin(b, h.w, h.d, ROOFS[h.roof % ROOFS.length] ?? 'roof3', rng, i % 3 !== 1);
    b.pop();
  });
  for (const p of VILLAGE.plots) plot(b, p, rng);
  for (const d of VILLAGE.stacks) haystack(b, d);
  for (const d of VILLAGE.bamboo) bamboo(b, d, rng);
}

/**
 * Draws the hills, the river's banks, the bridge, the water wheel, the jetty and the boat and the village into `b`, step
 * by step (V26-99 P1-2). The water surface is `riverWaterMeshes`; the trees on the hills come with the forest belt.
 */
export function* buildRiverSteps(b: Builder): Generator<void, void> {
  const rng = seeded(10107);
  buildHills(b);
  yield;
  buildBanks(b, rng);
  bridge(b);
  waterWheel(b);
  jettyAndBoat(b, rng);
  yield;
  buildVillage(b, rng);
}
