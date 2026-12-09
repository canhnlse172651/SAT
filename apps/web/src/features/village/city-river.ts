/**
 * V26-107 (owner 2026-12-09, reworked twice the same day — last: «Hướng núi và hướng sông chảy sẽ là phần đất ngoại ô
 * trống còn lại … núi đồi sẽ ở đầu góc hướng chùa đi qua và sông sẽ chạy xuống vùng nông trại ở dưới»): the north
 * outskirts' mountains, river and village. The mountains rise from their foot in the map's north-west corner (the
 * temple's side) and go on beyond the forest belt round that corner — distinct peaks of different heights in near,
 * middle and far ranks, sharp ridgelines, rocky cliffs, conifers on the lower slopes, snow on the highest, the farther the
 * hazier. The river rises in a lake on a shoulder of the mountains, falls over a cascade, leaves their foot and winds east
 * through the north land under a bridge at each hamlet and the lane's bridge, then turns south through the valley north
 * of the farm and runs on in the forest east of it. The riverside village ("bản làng"): small log houses like the farm's
 * in hamlets on both banks, vegetable plots, haystacks, bamboo, a water wheel, a jetty with a moored boat, packed-earth
 * paths. Where everything stands comes from `@sat/shared` (`MOUNTAINS`, `MOUNTAIN_PEAKS`, `RIVER`, `RIVER_BRIDGES`,
 * `VILLAGE` — the plan the walk keeps clear of). Static primitives into the town's batch builder (built in the S26 worker,
 * V26-99); the mountains and their trees are a few merged `ground:` geometries (one batch, no shadows); only the water
 * surfaces are meshes of their own, shimmering with the pond's water material (still under reduced motion). No textures,
 * no model files.
 *
 * The desktop view looks at the corner from the south-east: the mountains rise behind the map's corner, never over it.
 * Phones look from the south-west: what stands on the mountains hides only the mountains or the land beyond the map's
 * north edge; beyond the west belt it is kept below the height that would hide the map (`terrainAt(…).cap`).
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
  MAP,
  MOUNTAINS,
  MOUNTAIN_PEAKS,
  RIVER,
  RIVER_BRIDGES,
  type RiverBridge,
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

/** The water surface above the ground in the land; the bridges' decks (the chibi walks on them — `groundHeight`). */
export const RIVER_WATER_Y = 0.03;
export const RIVER_DECK_Y = 0.16;
/** Where the cascade falls (x), the height of its lip; where the river leaves the mountains (its bed is 0 beyond). */
const FALL_X = -76.4;
const FALL_H = 4.5;
const EXIT_X = -70.6;
/** The wider range beyond the belt round the corner (same centre as the foot). */
const RANGE = { rx: 80, rz: 80 } as const;

/* ---------- the river's centre line: nearest point, bed height ---------- */

/** Height of the river's bed at x: rising up the mountains to the lake, a step at the cascade, 0 out of the mountains. */
const bedX = (x: number) => {
  const above = FALL_H + Math.max(0, FALL_X - x) * 0.3;
  const below = Math.max(0, EXIT_X - x) * 0.3;
  const t = smooth(FALL_X - 0.5, FALL_X + 0.5, x);
  return above * (1 - t) + below * t;
};
const bedAt = (p: RiverPoint) => bedX(p.x);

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
    if (!best || d < best.d) best = { d, h: a.h + (b.h - a.h) * t, bed: bedX(a.x + dx * t) };
  }
  return best;
}

/** The river's source lake on the mountains' shoulder: its centre and radius. */
const SOURCE = RIVER[0] ?? { x: -87.5, z: -83.2, h: 1 };
const SOURCE_Y = bedX(SOURCE.x);
const SOURCE_R = 3.4;

/** True within `margin` of the river's water or its source lake (trees and decoration keep off it). */
export function nearRiver(x: number, z: number, margin: number): boolean {
  if (Math.hypot(x - SOURCE.x, z - SOURCE.z) < SOURCE_R + 0.6 + margin) return true;
  const r = riverNear(x, z);
  return !!r && r.d < r.h + margin;
}

/* ---------- the mountains ---------- */

/** How far (x, z) lies outside the map to the north or the west (0 in the map). */
const outOfMap = (x: number, z: number) => Math.max(0, MAP.x0 - x, MAP.z0 - z);
/** The elliptic distance from the mountains' centre: < 1 on their foot (`rx`, `rz`) or in the wider range (`RANGE`). */
const ell = (x: number, z: number, rx: number, rz: number) =>
  Math.hypot((x - MOUNTAINS.x) / rx, (z - MOUNTAINS.z) / rz);

/** A peak's height at (x, z): a cone with a sharp summit, its foot radius varying with the bearing (ridges and spurs). */
function peakAt(p: (typeof MOUNTAIN_PEAKS)[number], x: number, z: number): number {
  const dx = x - p.x;
  const dz = z - p.z;
  const d = Math.hypot(dx, dz);
  if (d >= p.r * 1.45) return 0;
  const a = Math.atan2(dz, dx);
  const spread =
    1 +
    0.24 * Math.sin(3 * a + p.x * 0.37) +
    0.13 * Math.sin(5 * a + p.z * 0.21) +
    0.06 * Math.sin(9 * a + p.h);
  const u = d / (p.r * spread);
  return u >= 1 ? 0 : p.h * Math.pow(1 - u, 1.3);
}

/**
 * The height that must not be passed at (x, z): beyond the west belt by the temple's side phones see the mountains from
 * the near side — a point h high at x shows over the ground 0.495 × h further east, which must stay off the map.
 */
const capAt = (x: number, z: number) =>
  x < MAP.x0 && z > -45 ? 2 * (MAP.x0 - 1 - x) - 3.5 : Infinity;

/**
 * The mountains' terrain at (x, z) (0 off them): on their foot in the map and its belt, and in the wider range beyond the
 * belt round the corner; with the river's valley, the source lake's basin and the cascade cut into it.
 */
function mountainAt(x: number, z: number): number {
  const q1 = ell(x, z, MOUNTAINS.rx, MOUNTAINS.rz);
  // the range's outline beyond the belt is lobed (spurs and bays), not an ellipse
  const ar = Math.atan2(z - MOUNTAINS.z, x - MOUNTAINS.x);
  const q2 =
    ell(x, z, RANGE.rx, RANGE.rz) *
    (1 + 0.11 * Math.sin(5 * ar + 1.1) + 0.07 * Math.sin(11 * ar + 0.4));
  const out = outOfMap(x, z);
  const m = Math.max(
    smooth(0, 0.16, 1 - q1),
    smooth(0, 0.24, 1 - q2) * smooth(1, FOREST_DEPTH + 2, out),
  );
  if (m <= 0) return 0;
  let hp = 0;
  for (const p of MOUNTAIN_PEAKS) hp = Math.max(hp, peakAt(p, x, z));
  // the massif between the peaks (valleys and saddles), sharper creases on it
  const depth = Math.max((1 - q1) * 45, (1 - q2) * 80);
  const base = (4 + 0.32 * Math.min(depth, 90)) * smooth(1, 24, depth);
  const crease =
    (2.2 * Math.pow(1 - Math.abs(Math.sin(0.13 * x + 0.07 * z)), 2) +
      1.4 * Math.pow(1 - Math.abs(Math.sin(0.29 * z - 0.11 * x + 1.3)), 2)) *
    smooth(2, 26, depth);
  let h = (Math.max(hp, base) + crease * (0.4 + 0.6 * Math.min(1, hp / 20))) * m;
  // the river's valley: a floor a little below its bed, banks rising from it (never below the water)
  const r = riverNear(x, z);
  if (r && r.bed > 0) {
    const floor = r.bed - 0.35;
    const w = smooth(r.h + 0.6, r.h + 12, r.d);
    h = floor + (Math.max(h, floor + (r.d - r.h) * 0.55) - floor) * Math.max(w, 0.02);
  } else if (r) {
    const w = smooth(r.h + 0.6, r.h + 10, r.d);
    if (h > -0.35) h = -0.35 + (h + 0.35) * w;
  }
  // the source lake's basin (the valley's bowl round its head): the floor under the lobed water, a low shore round it,
  // open where the stream leaves it (the shore never walls the stream's valley off)
  const ds = Math.hypot(x - SOURCE.x, z - SOURCE.z);
  if (ds < SOURCE_R + 3) {
    const edge = SOURCE_R + Math.sin(Math.atan2(z - SOURCE.z, x - SOURCE.x) * 3) * 0.5;
    if (ds < edge) h = Math.min(h, SOURCE_Y - 0.4);
    else if (!(r && r.d < r.h + 1.5 && x > SOURCE.x))
      h = Math.max(h, SOURCE_Y + 0.15 + (ds - edge) * 0.35);
  }
  // kept low enough on the phones' near side (a soft knee below the cap)
  const cap = capAt(x, z);
  if (cap < Infinity && h > cap * 0.75) {
    const k = Math.max(0.01, cap * 0.25);
    h = cap * 0.75 + k * Math.tanh((h - cap * 0.75) / k);
  }
  return out < 0.5 ? Math.max(h, 0) : Math.max(h, -0.6);
}

/** Grid lines of the terrain: finest on the foot in the map, coarser far away. */
function steps(from: number, to: number, n: number): number[] {
  return Array.from({ length: n }, (_, k) => from + ((to - from) * k) / n);
}
const COLS = [
  ...steps(-265, -175, 10),
  ...steps(-175, -125, 10),
  ...steps(-125, MAP.x0, 14),
  ...steps(MAP.x0, -60, 26),
  ...steps(-60, -24, 12),
  -24,
];
const ROWS = [
  ...steps(-240, -160, 9),
  ...steps(-160, -112, 12),
  ...steps(-112, MAP.z0, 12),
  ...steps(MAP.z0, -58, 24),
  ...steps(-58, -14, 11),
  -14,
];

/** The terrain's heights at the grid's corners (computed once: the mesh, the trees and the belt read them). */
let heights: Float32Array | null = null;
function grid(): Float32Array {
  if (heights) return heights;
  const h = new Float32Array(COLS.length * ROWS.length);
  ROWS.forEach((z, j) =>
    COLS.forEach((x, i) => {
      h[j * COLS.length + i] = mountainAt(x, z);
    }),
  );
  heights = h;
  return h;
}
/** The index of the grid line at or below v (`lines` ascending), or -1 outside them. */
function cellOf(lines: readonly number[], v: number): number {
  const last = lines.length - 1;
  if (v < (lines[0] ?? 0) || v >= (lines[last] ?? 0)) return -1;
  let lo = 0;
  let hi = last;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if ((lines[mid] ?? 0) <= v) lo = mid;
    else hi = mid;
  }
  return lo;
}

/**
 * The height of the drawn terrain at (x, z) — exactly the triangles of the mesh —, its steepness (the largest rise per
 * unit across the cell) and the height not to pass there; 0 / 0 off the mountains.
 */
export function terrainAt(x: number, z: number): { h: number; slope: number; cap: number } {
  const cap = capAt(x, z);
  const i = cellOf(COLS, x);
  const j = cellOf(ROWS, z);
  if (i < 0 || j < 0) return { h: 0, slope: 0, cap };
  const x0 = COLS[i] ?? 0;
  const x1 = COLS[i + 1] ?? 0;
  const z0 = ROWS[j] ?? 0;
  const z1 = ROWS[j + 1] ?? 0;
  const g = grid();
  const n = COLS.length;
  const a = g[j * n + i] ?? 0;
  const bb = g[j * n + i + 1] ?? 0;
  const c = g[(j + 1) * n + i + 1] ?? 0;
  const d = g[(j + 1) * n + i] ?? 0;
  if (Math.max(a, bb, c, d) < 0.02 && Math.min(a, bb, c, d) > -0.02) return { h: 0, slope: 0, cap };
  const u = (x - x0) / (x1 - x0);
  const v = (z - z0) / (z1 - z0);
  // the same diagonal as the mesh: a–c on odd cells, bb–d on even ones
  let h: number;
  if ((i + j) % 2) h = u >= v ? a + (bb - a) * u + (c - bb) * v : a + (c - d) * u + (d - a) * v;
  else h = u + v <= 1 ? a + (bb - a) * u + (d - a) * v : c + (d - c) * (1 - u) + (bb - c) * (1 - v);
  const slope = Math.max(
    Math.abs(bb - a) / (x1 - x0),
    Math.abs(c - d) / (x1 - x0),
    Math.abs(d - a) / (z1 - z0),
    Math.abs(c - bb) / (z1 - z0),
  );
  return { h, slope, cap };
}

/** Eighths of haze (towards the far ridge's pale colour) a facet `out` units beyond the map gets. */
const hazeOf = (out: number, jitter: number) =>
  Math.max(0, Math.min(6, Math.round(smooth(18, 120, out) * 6 + jitter)));

/** The material key of a terrain facet: forest floor, green / sage slopes, cliffs, snow — mixed with haze. */
function facetKey(e: number, ny: number, out: number, cx: number, cz: number): string {
  const n1 = Math.sin(cx * 0.31 + cz * 0.17) + Math.sin(cx * 0.07 - cz * 0.23);
  const snowLine = 31 + 3 * n1;
  let base: string;
  if (e > snowLine && ny > 0.5) base = 'snow';
  else if (ny < 0.62 || (e > 19 + 2 * n1 && ny < 0.8) || (e > snowLine && ny <= 0.5)) base = 'rock';
  else if (e < 4 + n1) base = 'pine';
  else if (e < 16 + 2 * n1) base = 'hill1';
  else base = 'hill2';
  // (the low ground melts into the forest floor: no haze there)
  const haze = Math.round(hazeOf(out, n1 * 0.4) * smooth(0.5, 6, e));
  return haze ? `ground:${base}~hill3~${haze}` : `ground:${base}`;
}

/** Appends the triangles of a key to its list. */
function pushTri(by: Map<string, number[]>, key: string, ...v: [number, number, number][]): void {
  let list = by.get(key);
  if (!list) {
    list = [];
    by.set(key, list);
  }
  for (const p of v) list.push(p[0], p[1], p[2]);
}

/**
 * The mountains: a low-poly height field, each facet coloured by its height, steepness and distance; flat cells are left
 * out, and the field sits 0.02 low so that its zero edge stays under the meadow.
 */
function buildMountains(by: Map<string, number[]>): void {
  const g = grid();
  const v = (i: number, j: number): [number, number, number] => [
    COLS[i] ?? 0,
    (g[j * COLS.length + i] ?? 0) - 0.02,
    ROWS[j] ?? 0,
  ];
  for (let j = 0; j + 1 < ROWS.length; j++)
    for (let i = 0; i + 1 < COLS.length; i++) {
      const a = v(i, j);
      const bb = v(i + 1, j);
      const c = v(i + 1, j + 1);
      const d = v(i, j + 1);
      if (Math.max(a[1], bb[1], c[1], d[1]) < 0.0) continue;
      // two triangles (wound counter-clockwise seen from above), the diagonal alternating for a less regular look
      const tris =
        (i + j) % 2
          ? [
              [a, c, bb],
              [a, d, c],
            ]
          : [
              [a, d, bb],
              [bb, d, c],
            ];
      for (const [p, q, r] of tris as [typeof a, typeof a, typeof a][]) {
        const ux = q[0] - p[0];
        const uy = q[1] - p[1];
        const uz = q[2] - p[2];
        const wx = r[0] - p[0];
        const wy = r[1] - p[1];
        const wz = r[2] - p[2];
        const nx = uy * wz - uz * wy;
        const nyRaw = uz * wx - ux * wz;
        const nz = ux * wy - uy * wx;
        const ny = nyRaw / (Math.hypot(nx, nyRaw, nz) || 1);
        const cx = (p[0] + q[0] + r[0]) / 3;
        const cz = (p[2] + q[2] + r[2]) / 3;
        const e = (p[1] + q[1] + r[1]) / 3;
        pushTri(by, facetKey(e, ny, outOfMap(cx, cz), cx, cz), p, q, r);
      }
    }
}

/** Conifers on the lower slopes (one or two cones each, merged; thinning out up the slopes, never on cliffs). */
function buildSlopeForest(by: Map<string, number[]>, rng: () => number): void {
  const cone = (key: string, x: number, y: number, z: number, r: number, h: number) => {
    const n = 6;
    const a0 = rng() * Math.PI;
    for (let k = 0; k < n; k++) {
      const a = a0 + (k / n) * Math.PI * 2;
      const c = a0 + ((k + 1) / n) * Math.PI * 2;
      pushTri(
        by,
        key,
        [x, y + h, z],
        [x + Math.cos(c) * r, y, z + Math.sin(c) * r],
        [x + Math.cos(a) * r, y, z + Math.sin(a) * r],
      );
    }
  };
  const step = 2.1;
  for (let x = -205; x <= -26; x += step)
    for (let z = -205; z <= -16; z += step) {
      const px = x + (rng() - 0.5) * step * 0.9;
      const pz = z + (rng() - 0.5) * step * 0.9;
      const m = terrainAt(px, pz);
      if (m.h < 0.5 || m.h > 12) continue;
      const out = outOfMap(px, pz);
      // thinner up the slopes and farther away
      if (rng() > 0.85 - m.h * 0.05 - out * 0.007) continue;
      // never on a cliff, in the river or on the source lake's shore
      if (m.slope > 1.1 || nearRiver(px, pz, 1.2)) continue;
      const s = 1.0 + rng() * 0.8;
      if (m.h + 2.6 * s > m.cap) continue;
      const haze = hazeOf(out, 0);
      const dark = rng() < 0.6 ? 'pine' : 'hill1';
      const key = haze ? `ground:${dark}~hill3~${haze}` : `ground:${dark}`;
      cone(key, px, m.h - 0.1, pz, 0.8 * s, 1.6 * s);
      if (rng() < 0.6) cone(key, px, m.h + 0.8 * s, pz, 0.55 * s, 1.3 * s);
    }
}

/** Adds the merged geometries of `by` (one per key) to the builder. */
function addMerged(b: Builder, by: Map<string, number[]>): void {
  for (const [key, pos] of by) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    b.add(key, g, IDENTITY);
    g.dispose();
  }
}

/* ---------- the river: banks, stones, reeds, the cascade, the water surfaces ---------- */

/** The river's centre line with its unit normal (to the left of the flow) and the height of its bed there. */
const COURSE = RIVER.map((p, i) => {
  const a = RIVER[Math.max(0, i - 1)] ?? p;
  const c = RIVER[Math.min(RIVER.length - 1, i + 1)] ?? p;
  const tx = c.x - a.x;
  const tz = c.z - a.z;
  const len = Math.hypot(tx, tz) || 1;
  const inMap = p.x >= MAP.x0 && p.x <= MAP.x1 && p.z >= MAP.z0 && p.z <= MAP.z1;
  return { ...p, nx: tz / len, nz: -tx / len, y: bedAt(p), inMap };
});

/** A ribbon along the river, `w(i)` its half width, at `y(i)` above the bed. */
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
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function addRibbon(b: Builder, key: string, g: BufferGeometry | null, uvWorld = 0): void {
  if (!g) return;
  b.add(key, g, IDENTITY, uvWorld);
  g.dispose();
}

/** On (or right by) a bridge's deck or the jetty. */
const offLimits = (x: number, z: number) =>
  RIVER_BRIDGES.some((b) => Math.abs(x - b.x) < b.half + 0.6 && Math.abs(z - b.z) < b.len + 0.6) ||
  (Math.abs(x - VILLAGE.jetty.x) < VILLAGE.jetty.w / 2 + 0.5 &&
    Math.abs(z - VILLAGE.jetty.z) < VILLAGE.jetty.d / 2 + 0.5);

/** The banks (a meadow strip through the forest east of the farm, sand at the water's edge), stones and reeds, the cascade. */
function buildBanks(b: Builder, rng: () => number): void {
  addRibbon(
    b,
    'ground:hill1',
    ribbon(
      (i) => (COURSE[i]?.h ?? 1) + 2.4,
      () => 0.008,
      // only beyond the map (in the map the meadow is green, on the mountains their own slopes)
      (i) => !COURSE[i]?.inMap,
    ),
  );
  addRibbon(
    b,
    tex('court', 'paving'),
    ribbon(
      (i) => (COURSE[i]?.h ?? 1) + 0.38,
      () => 0.014,
      (i) => (COURSE[i]?.y ?? 0) === 0,
    ),
    0.5,
  );
  // stones and reeds on the banks
  COURSE.forEach((p, i) => {
    if (i % 2) return;
    for (const s of [-1, 1]) {
      if (rng() < 0.45) continue;
      const off = p.h + 0.18 + rng() * 0.22;
      const x = p.x + s * p.nx * off;
      const z = p.z + s * p.nz * off;
      if (offLimits(x, z)) continue;
      const y = p.y > 0 ? terrainAt(x, z).h : 0;
      if (rng() < 0.55) b.sphere('stone', x, y + 0.04, z, 0.16 + rng() * 0.12, 0.09, 0.14, 6);
      else
        for (let k = 0; k < 4; k++)
          b.cone(
            k % 2 ? 'leaf' : 'hedge',
            x + (rng() - 0.5) * 0.3,
            y,
            z + (rng() - 0.5) * 0.3,
            0.05,
            0.45 + rng() * 0.35,
            4,
          );
    }
  });
  // boulders round the source lake
  for (let a = 0; a < Math.PI * 2; a += 0.5) {
    if (rng() < 0.35) continue;
    const rr = SOURCE_R + 0.5 + rng() * 0.6;
    const x = SOURCE.x + Math.cos(a) * rr;
    const z = SOURCE.z + Math.sin(a) * rr;
    b.sphere(
      'ground:rock',
      x,
      terrainAt(x, z).h,
      z,
      0.4 + rng() * 0.4,
      0.3 + rng() * 0.3,
      0.4 + rng() * 0.3,
      6,
    );
  }
  // the cascade: boulders round its foot, white spray (no shadows)
  const fall = COURSE.findIndex((p) => p.x > FALL_X + 0.6);
  const foot = COURSE[fall];
  if (foot) {
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      const rr = foot.h + 0.4 + rng() * 0.8;
      b.sphere(
        'ground:rock',
        foot.x + Math.cos(a) * rr,
        foot.y + 0.1,
        foot.z + Math.sin(a) * rr,
        0.5 + rng() * 0.5,
        0.35 + rng() * 0.4,
        0.5 + rng() * 0.4,
        6,
      );
    }
    for (let k = 0; k < 7; k++)
      b.sphere(
        'ground:snow',
        foot.x + (rng() - 0.5) * foot.h * 1.4,
        foot.y + 0.15 + rng() * 0.35,
        foot.z + (rng() - 0.5) * foot.h * 1.4,
        0.45 + rng() * 0.35,
        0.25 + rng() * 0.2,
        0.45 + rng() * 0.35,
        8,
      );
  }
}

/** The water surfaces (the scene's water material: they shimmer like the pond's): the river and its source lake. */
export function riverWaterMeshes(material: Material): Mesh[] {
  const out: Mesh[] = [];
  // (on the mountains the water never sinks under the drawn terrain: the cascade's face is coarser than its step)
  const g = ribbon(
    (i) => COURSE[i]?.h ?? 1,
    (i) => {
      const p = COURSE[i];
      if (!p || p.y <= 0) return RIVER_WATER_Y;
      return Math.max(0.05, terrainAt(p.x, p.z).h - p.y + 0.06);
    },
  );
  if (g) {
    const m = new Mesh(g, material);
    m.receiveShadow = true;
    out.push(m);
  }
  // the source lake: a rounded, lobed pool on the shoulder
  const lake = new BufferGeometry();
  const pos: number[] = [];
  const n = 20;
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2;
    const a1 = ((k + 1) / n) * Math.PI * 2;
    const r0 = SOURCE_R + Math.sin(a0 * 3) * 0.5;
    const r1 = SOURCE_R + Math.sin(a1 * 3) * 0.5;
    pos.push(
      SOURCE.x,
      SOURCE_Y + 0.05,
      SOURCE.z,
      SOURCE.x + Math.cos(a1) * r1,
      SOURCE_Y + 0.05,
      SOURCE.z + Math.sin(a1) * r1,
      SOURCE.x + Math.cos(a0) * r0,
      SOURCE_Y + 0.05,
      SOURCE.z + Math.sin(a0) * r0,
    );
  }
  lake.setAttribute('position', new Float32BufferAttribute(pos, 3));
  lake.computeVertexNormals();
  out.push(new Mesh(lake, material));
  return out;
}

/* ---------- the bridges, the water wheel, the jetty and the boat ---------- */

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

/** A wooden bridge across the river (its deck along z): stringers, planks, piles, posts and rails. */
function bridge(b: Builder, { x, z, half, len }: RiverBridge): void {
  const top = RIVER_DECK_Y;
  const rails = half > 1 ? [-1, -0.33, 0.33, 1] : [-1, 1];
  for (const s of rails) b.box('trunk', x + s * (half - 0.15), top - 0.1, z, 0.14, 0.12, 2 * len);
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

/**
 * The water wheel ("guồng nước"): a frame on the bank carries the axle out over the water (towards `side` along z), the
 * wheel turning in the stream's plane at its end, a bamboo trough leading back to the bank.
 */
function waterWheel(b: Builder): void {
  const w = VILLAGE.wheel;
  const reach = 1.3;
  const cy = 0.75;
  const r = 1.05;
  // (local +x points across the stream, to the wheel)
  b.push(w.x, 0, w.z, (-w.side * Math.PI) / 2);
  for (const dz of [-0.35, 0.35]) b.box('trunk', 0, cy / 2, dz, 0.12, cy + 0.1, 0.12);
  b.box('trunk', reach / 2, cy, 0, reach + 0.2, 0.1, 0.1);
  b.push(reach, cy, 0);
  const n = 12;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    // the rim (a chord per segment) and the spokes, in the local y–z plane, two rings 0.3 apart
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
  b.box('leaf2', reach / 2, cy + r + 0.05, 0, reach + 0.3, 0.08, 0.14);
  b.pop();
}

/** The jetty from the bank into the water (along z) and the boat moored beside it (along x). */
function jettyAndBoat(b: Builder, rng: () => number): void {
  const j = VILLAGE.jetty;
  for (let u = -j.d / 2 + 0.12; u <= j.d / 2 - 0.1; u += 0.24)
    b.box('wood', j.x, 0.12, j.z + u, j.w, 0.04, 0.2);
  for (const s of [-1, 1])
    for (const u of [-j.d / 2 + 0.15, 0, j.d / 2 - 0.15])
      b.box('trunk', j.x + s * (j.w / 2 - 0.08), -0.05, j.z + u, 0.1, 0.4, 0.1);
  // the boat ("thuyền"), along x: a dark hull, a lighter inside, a woven bamboo canopy, an oar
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
 * Draws the mountains with their forests, the river's banks and cascade, the bridges, the water wheel, the jetty and the
 * boat and the village into `b`, step by step (V26-99 P1-2). The water surfaces are `riverWaterMeshes`; the trees of the
 * belt round the mountains come with the forest belt (`city-town.ts`, standing on `terrainAt`).
 */
export function* buildRiverSteps(b: Builder): Generator<void, void> {
  const rng = seeded(10107);
  const by = new Map<string, number[]>();
  buildMountains(by);
  yield;
  buildSlopeForest(by, rng);
  addMerged(b, by);
  yield;
  buildBanks(b, rng);
  for (const br of RIVER_BRIDGES) bridge(b, br);
  waterWheel(b);
  jettyAndBoat(b, rng);
  yield;
  buildVillage(b, rng);
}
