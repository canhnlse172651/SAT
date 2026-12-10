/**
 * V26-107 (owner 2026-12-09, reworked twice the same day — last: «Hướng núi và hướng sông chảy sẽ là phần đất ngoại ô
 * trống còn lại … núi đồi sẽ ở đầu góc hướng chùa đi qua và sông sẽ chạy xuống vùng nông trại ở dưới»): the north
 * outskirts' mountains, river and village. The mountains rise from their foot in the map's north-west corner (the
 * temple's side) and go on beyond the forest belt round that corner — distinct peaks of different heights in near,
 * middle and far ranks, sharp ridgelines, rocky cliffs, conifers on the lower slopes, snow on the highest, the farther the
 * hazier. The river rises in a lake on a shoulder of the mountains, falls over a cascade, leaves their foot and winds east
 * through the north land under a bridge at each hamlet and the lane's bridge, then turns south through the valley north
 * of the farm, runs on in the forest east of it and (owner 2026-12-10) flows into the large lake at the farm, south of its
 * paddies (`FARM_LAKE`: sandy shore, reeds, stones, lily pads; V26-109: larger, bent out of shape, small jetties with
 * boats round it). The riverside village ("bản làng", V26-109): houses of five styles — log cabins, stilt houses, thatched
 * cottages, tiled houses with a verandah, granaries — in loose hamlets on both banks, turned every way; wet rice paddies
 * along both banks; vegetable plots, haystacks, bamboo, a water wheel, a jetty with a moored boat, meandering trails. Owner 2026-12-10: the range is a third of its first area (`MOUNTAIN_SCALE` about the map's corner — this file
 * draws it in the first range's frame, `old`, scaled down), 0.65 × as high, with more summits, finer ridges and gullies,
 * rock outcrops and scree. Where everything stands comes from `@sat/shared` (`MOUNTAINS`, `MOUNTAIN_PEAKS`, `RIVER`, `RIVER_BRIDGES`,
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
  type Color,
  Float32BufferAttribute,
  type Material,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  Quaternion,
  Vector3,
} from 'three';
import {
  FARM_LAKE,
  FARM_LAKE_DOCKS,
  FOREST_DEPTH,
  MAP,
  MOUNTAINS,
  MOUNTAIN_PEAKS,
  MOUNTAIN_HEIGHT,
  MOUNTAIN_SCALE,
  farmLakeRadius,
  farmLakeShore,
  inFarmLake,
  RIVER,
  RIVER_BRIDGES,
  type RiverBridge,
  VILLAGE,
  VILLAGE_PAD,
  hutWithDeck,
  type VillageBush,
  type VillageHouse,
  type VillageHut,
  type VillagePalm,
  type RiverPoint,
  seeded,
} from '@sat/shared';
import { type Builder, type Palette, tex, unitBox } from './city-art';
import { cabin, egret, farmer, gable, scarecrow } from './city-farm';

const IDENTITY = new Matrix4();
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The water surface above the ground in the land; the bridges' decks (the chibi walks on them — `groundHeight`). */
export const RIVER_WATER_Y = 0.03;
export const RIVER_DECK_Y = 0.16;
/** The range's scale (about the map's north-west corner) and its heights' (2026-12-10). */
const S = MOUNTAIN_SCALE;
const HS = MOUNTAIN_HEIGHT;
/** A length / coordinate of the first range (V26-107, 2026-12-09) in the smaller one, and back. */
const toNewX = (x: number) => MAP.x0 + (x - MAP.x0) * S;
const toNewZ = (z: number) => MAP.z0 + (z - MAP.z0) * S;
const toOldX = (x: number) => MAP.x0 + (x - MAP.x0) / S;
const toOldZ = (z: number) => MAP.z0 + (z - MAP.z0) / S;
/** Where the cascade falls (x), the height of its lip; where the river leaves the mountains (its bed is 0 beyond). */
const FALL_X = -86.0;
const FALL_H = 3.6;
const EXIT_X = -81.6;
/** The wider range beyond the belt round the corner (same centre as the foot). */
const RANGE = { rx: 80 * S, rz: 80 * S } as const;

/* ---------- the river's centre line: nearest point, bed height ---------- */

/** Height of the river's bed at x: rising up the mountains to the lake, a step at the cascade, 0 out of the mountains. */
const bedX = (x: number) => {
  const above = FALL_H + Math.max(0, FALL_X - x) * 0.45;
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
const SOURCE = RIVER[0] ?? { x: -91.1, z: -86.3, h: 1 };
const SOURCE_Y = bedX(SOURCE.x);
const SOURCE_R = 2.5;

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

/**
 * How far (x, z) lies from the flat land round the mountains (the meadow and the forest belt round the map): the way to the
 * belt's outer edge plus, where that point is on the foot, the way from there out of the foot (approximate, map units).
 */
function fromMeadow(x: number, z: number): number {
  const qx = Math.max(MAP.x0 - FOREST_DEPTH, Math.min(MAP.x1, x));
  const qz = Math.max(MAP.z0 - FOREST_DEPTH, Math.min(MAP.z1, z));
  const inset =
    Math.max(0, 1 - ell(qx, qz, MOUNTAINS.rx, MOUNTAINS.rz)) * Math.min(MOUNTAINS.rx, MOUNTAINS.rz);
  return Math.hypot(x - qx, z - qz) + inset;
}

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
    smooth(0, 0.45, 1 - q1),
    smooth(0, 0.24, 1 - q2) * smooth(1, FOREST_DEPTH + 2, out),
  );
  if (m <= 0) return 0;
  let hp = 0;
  for (const p of MOUNTAIN_PEAKS) hp = Math.max(hp, peakAt(p, x, z));
  // the massif between the peaks (valleys and saddles), sharper creases on it — in the first range's frame (`ox`, `oz`,
  // `depth` in its units), then the finer ridges and gullies of the smaller one (2026-12-10)
  const ox = toOldX(x);
  const oz = toOldZ(z);
  const depth = Math.max((1 - q1) * 45, (1 - q2) * 80);
  const base = HS * (4 + 0.32 * Math.min(depth, 90)) * smooth(1, 24, depth);
  const ridge = (v: number) => Math.pow(1 - Math.abs(Math.sin(v)), 2);
  const crease =
    HS *
    (2.2 * ridge(0.13 * ox + 0.07 * oz) +
      1.4 * ridge(0.29 * oz - 0.11 * ox + 1.3) +
      0.9 * ridge(0.47 * ox + 0.31 * oz + 0.6) +
      0.55 * ridge(0.83 * oz - 0.52 * ox + 2.2)) *
    smooth(2, 26, depth);
  // gullies: narrow grooves down the slopes (only where the ground rises, deeper higher up)
  const gully =
    HS * 1.1 * Math.pow(Math.abs(Math.sin(0.61 * ox - 0.43 * oz + 0.9)), 6) * smooth(6, 30, depth);
  let h = (Math.max(hp, base) + crease * (0.4 + 0.6 * Math.min(1, hp / 16)) - gully) * m;
  // (2026-12-10) the slopes rise from the meadow, never as a wall: at most 1 + 1.4 × the distance to the open land
  const capM = 1 + 1.4 * fromMeadow(x, z);
  h = Math.min(h, capM);
  // the river's valley: a floor a little below its bed, banks rising from it (never below the water) — only along the
  // valley (≤ 8 m out) and never over that cap (2026-12-10: the banks once lifted the land far from the river)
  const r = riverNear(x, z);
  if (r && r.bed > 0) {
    const floor = r.bed - 0.35;
    const w = smooth(r.h + 0.5, r.h + 7, r.d);
    const bank = Math.min(floor + Math.min(r.d - r.h, 8) * 0.8, capM);
    h = floor + (Math.max(h, bank) - floor) * Math.max(w, 0.02);
  } else if (r) {
    const w = smooth(r.h + 0.6, r.h + 7, r.d);
    if (h > -0.35) h = -0.35 + (h + 0.35) * w;
  }
  // the source lake's basin (the valley's bowl round its head): the floor under the lobed water, a low shore round it,
  // open where the stream leaves it (the shore never walls the stream's valley off)
  const ds = Math.hypot(x - SOURCE.x, z - SOURCE.z);
  if (ds < SOURCE_R + 2.2) {
    const edge = SOURCE_R + Math.sin(Math.atan2(z - SOURCE.z, x - SOURCE.x) * 3) * 0.5;
    if (ds < edge) h = Math.min(h, SOURCE_Y - 0.4);
    else if (!(r && r.d < r.h + 1.5 && x > SOURCE.x))
      h = Math.max(h, SOURCE_Y + 0.15 + (ds - edge) * 0.45);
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
/** (the first range's grid lines moved to the smaller range, about twice as many: finer facets — 2026-12-10) */
const COLS = [
  ...steps(-265, -175, 12),
  ...steps(-175, -125, 14),
  ...steps(-125, MAP.x0, 22),
  ...steps(MAP.x0, -60, 42),
  ...steps(-60, -24, 16),
  -24,
].map(toNewX);
const ROWS = [
  ...steps(-240, -160, 11),
  ...steps(-160, -112, 16),
  ...steps(-112, MAP.z0, 20),
  ...steps(MAP.z0, -58, 38),
  ...steps(-58, -14, 15),
  -14,
].map(toNewZ);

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
/**
 * The height at one grid corner: from the whole grid once it is built, otherwise only that corner (memoised) — the river's
 * water on the main thread reads a few hundred corners and must not build the ≈ 11 000 of the whole grid (2026-12-10 perf).
 */
const corners = new Map<number, number>();
function corner(i: number, j: number): number {
  const k = j * COLS.length + i;
  if (heights) return heights[k] ?? 0;
  let h = corners.get(k);
  if (h === undefined) {
    h = Math.fround(mountainAt(COLS[i] ?? 0, ROWS[j] ?? 0));
    corners.set(k, h);
  }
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
  const a = corner(i, j);
  const bb = corner(i + 1, j);
  const c = corner(i + 1, j + 1);
  const d = corner(i, j + 1);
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
  Math.max(0, Math.min(6, Math.round(smooth(18 * S, 120 * S, out) * 6 + jitter)));

/** The material key of a terrain facet: forest floor, green / sage slopes, cliffs, snow — mixed with haze. */
function facetKey(e: number, ny: number, out: number, cx: number, cz: number): string {
  const n1 = Math.sin((cx * 0.31 + cz * 0.17) / S) + Math.sin((cx * 0.07 - cz * 0.23) / S);
  const snowLine = HS * (34 + 3 * n1);
  let base: string;
  if (e > snowLine && ny > 0.5) base = 'snow';
  else if (ny < 0.62 || (e > HS * (19 + 2 * n1) && ny < 0.8) || (e > snowLine && ny <= 0.5))
    base = 'rock';
  else if (e < HS * (4 + n1)) base = 'pine';
  else if (e < HS * (16 + 2 * n1)) base = 'hill1';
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
  const step = 1.5;
  for (let x = toNewX(-205); x <= toNewX(-26); x += step)
    for (let z = toNewZ(-205); z <= toNewZ(-16); z += step) {
      const px = x + (rng() - 0.5) * step * 0.9;
      const pz = z + (rng() - 0.5) * step * 0.9;
      const m = terrainAt(px, pz);
      if (m.h < 0.4 || m.h > 12 * HS) continue;
      const out = outOfMap(px, pz);
      // thinner up the slopes and farther away
      if (rng() > 0.85 - m.h * 0.06 - out * 0.012) continue;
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

/**
 * Rock outcrops and scree on the steeper slopes (2026-12-10: the smaller range's finer detail) — never in the river, on
 * the source lake's shore or above the phones' height cap; hazier with distance like the slopes.
 */
function buildOutcrops(b: Builder, rng: () => number): void {
  const step = 1.6;
  for (let x = toNewX(-150); x <= toNewX(-40); x += step)
    for (let z = toNewZ(-150); z <= toNewZ(-40); z += step) {
      const px = x + (rng() - 0.5) * step;
      const pz = z + (rng() - 0.5) * step;
      if (rng() > 0.09) continue;
      const m = terrainAt(px, pz);
      const out = outOfMap(px, pz);
      if (m.h < 1.2 || m.slope < 0.45 || m.slope > 1.3 || out > 18 || nearRiver(px, pz, 1))
        continue;
      const r = 0.3 + rng() * 0.5 + Math.min(0.5, m.slope * 0.18);
      if (m.h + r > m.cap) continue;
      const haze = hazeOf(out, 0);
      b.sphere(
        haze ? `ground:rock~hill3~${haze}` : 'ground:rock',
        px,
        m.h - r * 0.25,
        pz,
        r,
        r * (0.45 + rng() * 0.4),
        r * (0.65 + rng() * 0.4),
        6,
      );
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

/** (2026-12-10) In the farm's lake from the point before on: the river's ribbons stop at its shore (one step in). */
const inLake = (i: number) => {
  const p = COURSE[i];
  const q = COURSE[i - 1];
  return !!p && !!q && inFarmLake(p.x, p.z) && inFarmLake(q.x, q.z);
};

/** (V26-111) The first point of the river inside the farm's lake, and where its last `MOUTH_LEN` units before it begin. */
const MOUTH_LEN = 9;
const MOUTH_AT = Math.max(
  0,
  COURSE.findIndex((_, i) => inLake(i)),
);
const MOUTH_FROM = (() => {
  const m = COURSE[MOUTH_AT];
  let i = MOUTH_AT;
  while (i > 0 && m) {
    const p = COURSE[i - 1];
    if (!p || Math.hypot(p.x - m.x, p.z - m.z) >= MOUTH_LEN) break;
    i--;
  }
  return Math.max(0, i - 1);
})();

/** A ribbon along the river, `w(i)` its half width, at `y(i)` above the bed. */
function ribbon(
  w: (i: number) => number,
  y: (i: number) => number,
  keep: (i: number) => boolean = () => true,
  colour?: (i: number) => Color,
): BufferGeometry | null {
  const pos: number[] = [];
  const col: number[] = [];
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
    if (colour) {
      const c = colour(i);
      col.push(c.r, c.g, c.b, c.r, c.g, c.b);
    }
    // (the left edge is at +normal: this winding faces up)
    if (open >= 0) idx.push(open, open + 1, base, open + 1, base + 1, base);
    open = base;
  });
  if (!idx.length) return null;
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  if (colour) g.setAttribute('color', new Float32BufferAttribute(col, 3));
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
      (i) => !COURSE[i]?.inMap && !inLake(i),
    ),
  );
  addRibbon(
    b,
    // (V26-111) a rim of wet brown earth at the water's edge, not paving
    tex('earth2', 'grass'),
    ribbon(
      (i) => (COURSE[i]?.h ?? 1) + 0.38,
      () => 0.014,
      (i) => (COURSE[i]?.y ?? 0) === 0 && !inLake(i),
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
  // (V26-110, the reference picture) boulders along the village's banks, half in the water, ferns between them
  const byHut = (x: number, z: number) =>
    VILLAGE.huts.some((h) => {
      const r = hutWithDeck(h);
      const dx = x - r.x;
      const dz = z - r.z;
      const ux = dx * Math.cos(r.ry) - dz * Math.sin(r.ry);
      const uz = dx * Math.sin(r.ry) + dz * Math.cos(r.ry);
      return Math.abs(ux) < r.w / 2 + 1.4 && Math.abs(uz) < r.d / 2 + 0.6;
    }) || Math.hypot(x - VILLAGE.wheel.x, z - VILLAGE.wheel.z) < 2.2;
  COURSE.forEach((p) => {
    if (!p.inMap || p.y !== 0 || p.z > -29 || p.x < -74 || inFarmLake(p.x, p.z)) return;
    for (const s of [-1, 1]) {
      if (rng() < 0.4) continue;
      const off = p.h - 0.1 + rng() * 0.35;
      const x = p.x + s * p.nx * off;
      const z = p.z + s * p.nz * off;
      if (offLimits(x, z) || byHut(x, z)) continue;
      const r = 0.2 + rng() * 0.28;
      b.sphere(rng() < 0.5 ? 'ground:rock' : 'stone', x, 0.02, z, r, r * 0.7, r * 0.85, 6);
      if (rng() < 0.35)
        for (let k = 0; k < 3; k++)
          b.cone(
            'hedge',
            x + s * p.nx * (r + 0.1) + (rng() - 0.5) * 0.3,
            0,
            z + s * p.nz * (r + 0.1) + (rng() - 0.5) * 0.3,
            0.12,
            0.35 + rng() * 0.2,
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

/**
 * The water surfaces (the scene's water material: they shimmer like the pond's): the river and its source lake; the farm's
 * lake (V26-111, given the palette `P`) in its own turquoise — deep in the middle, lighter towards the shore — whose
 * material is marked `userData.shimmer` for the scene to make it glint too.
 */
export function riverWaterMeshes(material: Material, P?: Palette): Mesh[] {
  const out: Mesh[] = [];
  // (on the mountains the water never sinks under the drawn terrain: the cascade's face is coarser than its step)
  const half = (i: number) => COURSE[i]?.h ?? 1;
  const lift = (i: number) => {
    const p = COURSE[i];
    if (!p || p.y <= 0) return RIVER_WATER_Y;
    return Math.max(0.05, terrainAt(p.x, p.z).h - p.y + 0.06);
  };
  // (V26-111) given the palette, the last stretch before the farm's lake turns towards the lake's shallow turquoise
  const from = P ? MOUTH_FROM : COURSE.length;
  const g = ribbon(half, lift, (i) => !inLake(i) && i <= from);
  if (g) {
    const m = new Mesh(g, material);
    m.receiveShadow = true;
    out.push(m);
  }
  if (P) {
    const mouth = COURSE[MOUTH_AT];
    const tint = (i: number) => {
      const p = COURSE[i];
      const d = p && mouth ? Math.hypot(p.x - mouth.x, p.z - mouth.z) : 0;
      const t = 1 - Math.min(1, d / MOUTH_LEN);
      return P.water.clone().lerp(P.lakeShallow, t * t * (3 - 2 * t));
    };
    const mg = ribbon(half, lift, (i) => !inLake(i) && i >= from, tint);
    if (mg) {
      const mm = new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.94 });
      mm.userData.shimmer = true;
      const m = new Mesh(mg, mm);
      m.receiveShadow = true;
      out.push(m);
    }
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
  // (2026-12-10) the large lake at the farm, where the river ends
  if (P) {
    out.push(farmLakeWater(P));
    return out;
  }
  const farm: number[] = [];
  for (let k = 0; k < LAKE_N; k++) {
    const [ax, az] = lakePoint(k, 0.05);
    const [bx, bz] = lakePoint(k + 1, 0.05);
    farm.push(FARM_LAKE.x, LAKE_Y, FARM_LAKE.z, bx, LAKE_Y, bz, ax, LAKE_Y, az);
  }
  const fg = new BufferGeometry();
  fg.setAttribute('position', new Float32BufferAttribute(farm, 3));
  fg.computeVertexNormals();
  const fm = new Mesh(fg, material);
  fm.receiveShadow = true;
  out.push(fm);
  return out;
}

/* ---------- (owner 2026-12-10) the river's mouth: the large lake at the farm ---------- */

/** The share of the way from the centre to the shore of each ring of the lake's water (V26-111). */
const LAKE_RINGS = [0, 0.3, 0.52, 0.7, 0.82, 0.91, 0.97, 1] as const;

/**
 * V26-111 (owner: «thiết kế cái hồ như tương tự vậy», a reference picture): the lake's water in rings following its shore,
 * coloured by depth — deep blue-teal in the middle, turquoise, a light aqua shallow towards the shore.
 */
function farmLakeWater(P: Palette): Mesh {
  const tint = (f: number): Color => {
    if (f <= 0.3) return P.lakeDeep.clone();
    if (f <= 0.75) return P.lakeDeep.clone().lerp(P.lake, (f - 0.3) / 0.45);
    return P.lake.clone().lerp(P.lakeShallow, (f - 0.75) / 0.25);
  };
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  LAKE_RINGS.forEach((f, i) => {
    const c = tint(f);
    for (let k = 0; k < LAKE_N; k++) {
      const a = (k / LAKE_N) * Math.PI * 2;
      const r = (farmLakeRadius(a) + 0.05) * f;
      pos.push(FARM_LAKE.x + Math.cos(a) * r, LAKE_Y, FARM_LAKE.z + Math.sin(a) * r);
      col.push(c.r, c.g, c.b);
      if (i === 0) continue;
      const o = (i - 1) * LAKE_N;
      const n = i * LAKE_N;
      const k1 = (k + 1) % LAKE_N;
      // (the bearing grows from +x towards +z: this winding faces up)
      idx.push(o + k, o + k1, n + k, n + k, o + k1, n + k1);
    }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.96 });
  m.userData.shimmer = true;
  const mesh = new Mesh(g, m);
  mesh.receiveShadow = true;
  return mesh;
}

/** Points round the lake's shore, `grow` beyond it. */
const LAKE_N = 144;
const lakePoint = (k: number, grow: number): [number, number] => {
  const a = (k / LAKE_N) * Math.PI * 2;
  const r = farmLakeRadius(a) + grow;
  return [FARM_LAKE.x + Math.cos(a) * r, FARM_LAKE.z + Math.sin(a) * r];
};

/** A ring round the lake between `inner` and `outer` (beyond its shore), at `y`, facing up. */
function lakeRing(inner: number, outer: number, y: number): BufferGeometry {
  const pos: number[] = [];
  for (let k = 0; k < LAKE_N; k++) {
    const [ax, az] = lakePoint(k, inner);
    const [bx, bz] = lakePoint(k, outer);
    const [cx, cz] = lakePoint(k + 1, outer);
    const [dx, dz] = lakePoint(k + 1, inner);
    // (the bearing grows from +x towards +z: this winding faces up)
    pos.push(ax, y, az, dx, y, dz, bx, y, bz, bx, y, bz, dx, y, dz, cx, y, cz);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** (V26-111) The bearings of the sandy beach (south-west, by the landings); V26-112: no rocky shore any more. */
const BEACH = [1.65, 2.95] as const;

/**
 * A band round the lake between `inner(a, k)` and `outer(a, k)` beyond the shore, at `y`, facing up — only where `keep`
 * holds (V26-111: the beach).
 */
function lakeBand(
  inner: (a: number, k: number) => number,
  outer: (a: number, k: number) => number,
  keep: (a: number, k: number) => boolean,
  y: number,
): BufferGeometry | null {
  const pos: number[] = [];
  for (let k = 0; k < LAKE_N; k++) {
    const a = (k / LAKE_N) * Math.PI * 2;
    const a1 = ((k + 1) / LAKE_N) * Math.PI * 2;
    if (!keep(a, k)) continue;
    const [ax, az] = lakePoint(k, inner(a, k));
    const [bx, bz] = lakePoint(k, outer(a, k));
    const [cx, cz] = lakePoint(k + 1, outer(a1, k + 1));
    const [dx, dz] = lakePoint(k + 1, inner(a1, k + 1));
    pos.push(ax, y, az, dx, y, dz, bx, y, bz, bx, y, bz, dx, y, dz, cx, y, cz);
  }
  if (!pos.length) return null;
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** The lake's shore and life: a sandy rim, pebbles, reeds, lily pads, a jetty on the south-west shore with a boat. */
function buildFarmLake(b: Builder, rng: () => number): void {
  addRibbon(b, 'ground:hill1', lakeRing(0.2, 1.6, 0.006));
  // (V26-111, the reference picture) a rim of wet brown earth all round, a sandy beach on the south-west by the landings
  addRibbon(b, tex('earth2', 'grass'), lakeRing(-0.4, 0.3, 0.012), 0.5);
  addRibbon(
    b,
    tex('court', 'grass'),
    lakeBand(
      () => -0.35,
      (a) => 0.35 + 0.6 * Math.max(0, Math.sin(((a - BEACH[0]) / (BEACH[1] - BEACH[0])) * Math.PI)),
      (a) => a > BEACH[0] && a < BEACH[1],
      0.014,
    ),
    0.5,
  );
  // bushes hugging the green shore (not the beach, the landings or the river's mouth)
  for (let k = 0; k < LAKE_N; k += 1) {
    const a = (k / LAKE_N) * Math.PI * 2;
    const [x, z] = lakePoint(k + rng() * 0.5, 0.2 + rng() * 0.15);
    if ((a > BEACH[0] && a < BEACH[1]) || nearRiver(x, z, 1.2) || nearJetty(x, z)) continue;
    if (rng() < 0.4) continue;
    const s = 0.28 + rng() * 0.2;
    b.sphere(k % 3 ? 'hedge' : 'leaf', x, s * 0.8, z, s, s * 0.85, s, 6);
    if (rng() < 0.5)
      b.sphere('leaf2', x + s * 0.6, s * 0.6, z + s * 0.3, s * 0.7, s * 0.6, s * 0.7, 6);
  }
  // pebbles and reeds round the shore (not where the river comes in)
  for (let k = 0; k < LAKE_N; k++) {
    if (rng() < 0.35) continue;
    const [x, z] = lakePoint(k + rng() * 0.8, 0.1 + rng() * 0.45);
    if (nearRiver(x, z, 0.8) || nearJetty(x, z)) continue;
    if (rng() < 0.45) b.sphere('stone', x, 0.03, z, 0.14 + rng() * 0.14, 0.08, 0.12, 6);
    else
      for (let i = 0; i < 5; i++)
        b.cone(
          i % 2 ? 'leaf' : 'hedge',
          x + (rng() - 0.5) * 0.45,
          0,
          z + (rng() - 0.5) * 0.45,
          0.05,
          0.5 + rng() * 0.45,
          4,
        );
  }
  // lily pads in a few clusters on the west and south of the water
  for (const [a, n] of [
    [2.75, 7],
    [1.8, 6],
    [-1.6, 5],
    [0.55, 4],
    // V26-115: the larger lake's south and middle
    [1.3, 7],
    [2.2, 6],
    [-0.3, 5],
  ] as const) {
    const r0 = farmLakeRadius(a) * 0.72;
    for (let i = 0; i < n; i++) {
      const rr = r0 + (rng() - 0.5) * 2.4;
      const aa = a + (rng() - 0.5) * 0.35;
      const x = FARM_LAKE.x + Math.cos(aa) * rr;
      const z = FARM_LAKE.z + Math.sin(aa) * rr;
      const r = 0.22 + rng() * 0.18;
      b.cyl(i % 3 ? 'leaf' : 'leaf2', x, LAKE_Y + 0.008, z, r, 0.012, 9);
      if (i % 4 === 1) b.sphere('blossom', x + r * 0.3, LAKE_Y + 0.06, z, 0.07, 0.06, 0.07, 6);
    }
  }
  // (V26-109) the small landings: a plank jetty from the shore straight out (its land end on the sand), posts, a boat
  // moored beside it, a mooring post
  FARM_LAKE_DOCKS.forEach((d, i) => {
    const root = farmLakeShore(d.a, 0.35);
    const len = d.len + 0.35;
    const w = 0.8 + (i % 2) * 0.25;
    b.push(root.x, 0, root.z, -(d.a + Math.PI));
    for (let u = 0.12; u <= len; u += 0.26) b.box('wood', u, 0.16, 0, 0.22, 0.04, w);
    for (const s of [-1, 1]) {
      b.box('trunk', len / 2, 0.12, (s * (w - 0.2)) / 2, len, 0.06, 0.08);
      for (let u = 0.2; u <= len; u += 1.3) b.box('trunk', u, 0.05, (s * w) / 2, 0.1, 0.42, 0.1);
    }
    b.cyl('trunk', len - 0.1, -0.2, w / 2 + 0.1, 0.06, 0.62, 6);
    const side = i % 2 ? -1 : 1;
    b.push(len * 0.62, LAKE_Y, side * (w / 2 + 0.55), Math.PI / 2 + (rng() - 0.5) * 0.3);
    rowBoat(b, rng, 2.0 + (i % 3) * 0.3);
    b.pop();
    b.pop();
  });
}

/** The water's level on the lake (just over the river's, which ends in it). */
const LAKE_Y = RIVER_WATER_Y + 0.006;
/** By one of the lake's landings (no reeds or stones there). */
const nearJetty = (x: number, z: number) =>
  FARM_LAKE_DOCKS.some((d) => {
    const p = farmLakeShore(d.a, 0);
    return Math.hypot(x - p.x, z - p.z) < 1.8;
  });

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

/**
 * A stone bridge across the river (its deck along z; V26-110, after the owner's reference picture): a paved deck between
 * stone kerbs, white balusters under a white rail, stone pillars with white caps at its ends, stone piers in the water.
 */
function bridge(b: Builder, { x, z, half, len }: RiverBridge): void {
  const top = RIVER_DECK_Y;
  b.box(tex('stone', 'paving'), x, top - 0.05, z, 2 * half, 0.1, 2 * len, 0, 0.5);
  for (const u of [-0.9, 0.9]) b.box('stone', x, -0.22, z + u, 2 * half - 0.1, top + 0.2, 0.34);
  for (const s of [-1, 1]) {
    const sx = x + s * (half - 0.07);
    b.box('stone', sx, top - 0.2, z, 0.22, 0.36, 2 * len - 0.5);
    b.box('kerb', sx, top + 0.03, z, 0.18, 0.12, 2 * len);
    for (let u = -len + 0.36; u <= len - 0.35; u += 0.3)
      b.box('frame', sx, top + 0.27, z + u, 0.07, 0.36, 0.07);
    b.box('frame', sx, top + 0.48, z, 0.12, 0.07, 2 * len - 0.4);
    for (const e of [-1, 1]) {
      b.box('stone', sx, top + 0.3, z + e * (len - 0.13), 0.26, 0.6, 0.26);
      b.box('frame', sx, top + 0.63, z + e * (len - 0.13), 0.32, 0.06, 0.32);
    }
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
  const bt = VILLAGE.boat;
  b.push(bt.x, RIVER_WATER_Y, bt.z, Math.PI / 2);
  rowBoat(b, rng, bt.len);
  b.pop();
}

/** A boat ("thuyền") along the frame's z: a dark hull, a lighter inside, a woven bamboo canopy, an oar. */
function rowBoat(b: Builder, rng: () => number, len: number): void {
  b.sphere('timber', 0, 0.04, 0, 0.42, 0.22, len / 2, 12);
  b.sphere('wood', 0, 0.09, 0, 0.34, 0.14, len / 2 - 0.12, 12);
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
}

/* ---------- the village ---------- */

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

/** Thatch (fresh straw or old, darker), by a house's roof index. */
const THATCH = [tex('wall3', 'grass'), tex('roof3', 'grass')];

/**
 * A hip roof over a w × d box whose walls end at y (in the current frame): its ridge along the longer side (a pyramid on a
 * square), eaves `o` beyond the walls, a ridge beam.
 */
function hipRoof(
  b: Builder,
  key: string,
  w: number,
  d: number,
  y: number,
  rise: number,
  o: number,
): void {
  const x0 = -w / 2 - o;
  const x1 = w / 2 + o;
  const z0 = -d / 2 - o;
  const z1 = d / 2 + o;
  const top = y + rise;
  const along = w >= d;
  const r = along ? (w - d) / 2 : 0;
  const q = along ? 0 : (d - w) / 2;
  const uv: [number, number][] = [
    [0, 0],
    [w, 0],
    [w, 1],
    [0, 1],
  ];
  const v = (x: number, yy: number, z: number) => new Vector3(x, yy, z);
  // front, back (+z / −z), then the two ends
  b.quad(key, v(x0, y, z1), v(x1, y, z1), v(r, top, q), v(-r, top, q), uv);
  b.quad(key, v(x1, y, z0), v(x0, y, z0), v(-r, top, -q), v(r, top, -q), uv);
  b.quad(key, v(x1, y, z1), v(x1, y, z0), v(r, top, -q), v(r, top, q), uv);
  b.quad(key, v(x0, y, z0), v(x0, y, z1), v(-r, top, q), v(-r, top, -q), uv);
  if (r > 0.05 || q > 0.05) b.box('trunk', 0, top + 0.03, 0, 2 * r + 0.12, 0.08, 2 * q + 0.12);
}

/**
 * V26-114 (owner 2026-12-10: «kiến trúc nhà sửa lại theo hướng tây nguyên, đồng quê, nhà gỗ»): a Central-Highlands roof —
 * a steep thatched gable whose ridge is longer than its eaves, so the gable ends lean outwards like an axe blade (as on a
 * "nhà rông"), wooden gable boards, crossed horns at the ridge's ends. The ridge runs along the longer side.
 */
function axeRoof(
  b: Builder,
  key: string,
  w: number,
  d: number,
  y: number,
  rise: number,
  o: number,
  flare: number,
): void {
  if (w < d) {
    b.push(0, 0, 0, Math.PI / 2);
    axeRoof(b, key, d, w, y, rise, o, flare);
    b.pop();
    return;
  }
  const ex = w / 2 + o;
  const hd = d / 2 + o;
  const rx = ex + flare;
  const top = y + rise;
  const v = (x: number, yy: number, z: number) => new Vector3(x, yy, z);
  const uv: [number, number][] = [
    [0, 0],
    [w, 0],
    [w, 1],
    [0, 1],
  ];
  b.quad(key, v(-ex, y, hd), v(ex, y, hd), v(rx, top, 0), v(-rx, top, 0), uv);
  b.quad(key, v(ex, y, -hd), v(-ex, y, -hd), v(-rx, top, 0), v(rx, top, 0), uv);
  b.tri('wood', v(ex, y, hd), v(ex, y, -hd), v(rx, top, 0));
  b.tri('wood', v(-ex, y, -hd), v(-ex, y, hd), v(-rx, top, 0));
  b.box('trunk', 0, top + 0.03, 0, 2 * rx + 0.1, 0.09, 0.12);
  for (const s of [-1, 1]) {
    // the crossed horns over each end of the ridge
    b.push(s * (rx + 0.02), top, 0, Math.PI / 2);
    for (const t of [-0.55, 0.55]) boxX(b, 'trunk', 0, 0.22, 0, 0.05, 0.55, 0.05, t);
    b.pop();
  }
}

/** A notched log ladder ("cầu thang" of a highland stilt house) from the ground at z1 up to a floor of height h at z0. */
function logLadder(b: Builder, x: number, z0: number, z1: number, h: number): void {
  const len = Math.hypot(h, z1 - z0);
  const tilt = Math.atan2(z1 - z0, h);
  boxX(b, 'trunk', x, h / 2, (z0 + z1) / 2, 0.16, len, 0.12, tilt);
  for (let t = 0.18; t < 0.95; t += 0.2)
    b.box('timber', x, h * t + 0.04, z1 + (z0 - z1) * t + 0.05, 0.2, 0.04, 0.08);
  // the carved top: two horns over the floor's edge
  for (const s of [-1, 1]) b.box('trunk', x + s * 0.07, h + 0.16, z0, 0.04, 0.3, 0.04);
}

/** Round posts in rows under a floor at fy, `n` along x, on both long sides (and the middle when deep). */
function stilts(b: Builder, w: number, d: number, fy: number, n: number): void {
  const rows = d > 2.4 ? [-1, 0, 1] : [-1, 1];
  for (let k = 0; k <= n; k++)
    for (const s of rows)
      b.cyl('trunk', -w / 2 + 0.12 + (k * (w - 0.24)) / n, 0, s * (d / 2 - 0.12), 0.07, fy, 6);
}

/**
 * A longhouse on stilts ("nhà dài", Central Highlands): a floor 1.1 m up on rows of round posts, walls of woven bamboo with
 * slats, a verandah along the front with a rail and two notched log ladders, a long thatched roof with low eaves.
 */
function longHouse(b: Builder, h: VillageHouse): void {
  const { w, d } = h;
  const fy = 1.1;
  stilts(b, w, d, fy, Math.max(3, Math.round(w / 0.7)));
  b.box('timber', 0, fy + 0.04, 0, w + 0.1, 0.08, d + 0.1);
  const rd = d - 0.6;
  const rz = -0.3;
  const wy = fy + 0.08;
  b.box('wall3', 0, wy + 0.5, rz, w - 0.1, 1.0, rd);
  for (const y of [0.2, 0.5, 0.8])
    b.box('timber', 0, wy + y, rz + rd / 2 + 0.01, w - 0.1, 0.035, 0.02);
  b.box('door', -w * 0.22, wy + 0.42, rz + rd / 2 + 0.03, 0.45, 0.84, 0.03);
  b.box('door', w * 0.25, wy + 0.55, rz + rd / 2 + 0.03, 0.36, 0.26, 0.03);
  // the verandah's rail, open where the ladders come up
  for (const [u0, u1] of [
    [-w / 2, -w * 0.38],
    [-w * 0.02, w / 2],
  ] as const) {
    b.box('trunk', (u0 + u1) / 2, wy + 0.42, d / 2 - 0.03, u1 - u0, 0.05, 0.05);
    for (let u = u0; u <= u1 + 0.01; u += 0.28)
      b.box('trunk', u, wy + 0.2, d / 2 - 0.03, 0.035, 0.4, 0.035);
  }
  logLadder(b, -w * 0.3, d / 2, d / 2 + 0.5, fy + 0.06);
  logLadder(b, -w * 0.1, d / 2, d / 2 + 0.5, fy + 0.06);
  hipRoof(b, THATCH[h.roof % 2] ?? 'wall3', w, d, wy + 1.0, 1.55, 0.45);
  // firewood and a loom's frame under the floor, gourds hanging by the door
  b.box('trunk', w * 0.2, 0.15, -d * 0.15, 0.9, 0.3, 0.5);
  b.box('timber', -w * 0.25, 0.4, -d * 0.1, 0.06, 0.8, 0.8);
  b.sphere('wall3', -w * 0.4, wy + 0.65, rz + rd / 2 + 0.08, 0.1, 0.13, 0.1, 7);
}

/**
 * A highland stilt house ("nhà sàn", Ba Na / Gia Rai style): a floor 0.85 m up, plank walls, a notched log ladder to the
 * door, a very steep axe-blade thatch (`axeRoof`).
 */
function highlandStilt(b: Builder, h: VillageHouse, rng: () => number): void {
  const { w, d } = h;
  const fy = 0.85;
  stilts(b, w, d, fy, 2);
  b.box('timber', 0, fy + 0.04, 0, w + 0.1, 0.08, d + 0.1);
  const rd = d - 0.4;
  const rz = -0.2;
  const wy = fy + 0.08;
  b.box('wood', 0, wy + 0.5, rz, w - 0.12, 1.0, rd);
  for (let u = -w / 2 + 0.2; u < w / 2 - 0.1; u += 0.24)
    b.box('trunk', u, wy + 0.5, rz + rd / 2 + 0.01, 0.025, 1.0, 0.02);
  b.box('door', 0, wy + 0.42, rz + rd / 2 + 0.03, 0.46, 0.84, 0.03);
  logLadder(b, 0, d / 2, d / 2 + 0.45, fy + 0.06);
  axeRoof(
    b,
    THATCH[(h.roof + 1) % 2] ?? 'wall3',
    w - 0.1,
    d - 0.1,
    wy + 1.0,
    1.75 + rng() * 0.2,
    0.3,
    0.45,
  );
  // a water gourd rack and a mortar for husking rice by the ladder
  b.cyl('trunk', w * 0.36, 0, d / 2 + 0.3, 0.14, 0.4, 8);
  b.cyl('timber', w * 0.36, 0.4, d / 2 + 0.3, 0.035, 0.7, 5);
}

/**
 * A country wooden house of three bays ("nhà gỗ ba gian"): a low floor on short stumps, plank walls behind a verandah of
 * four posts, three wooden doors, a roof of wooden shingles.
 */
function woodenHouse(b: Builder, h: VillageHouse, rng: () => number): void {
  const { w, d } = h;
  const py = 0.3;
  const wh = 1.5;
  for (const u of [-0.5, -1 / 6, 1 / 6, 0.5])
    for (const s of [-1, 1])
      b.box('stone', u * (w - 0.1), py / 2, s * (d / 2 - 0.08), 0.16, py, 0.16);
  b.box('timber', 0, py, 0, w + 0.1, 0.07, d + 0.1);
  const rd = d - 0.6;
  const rz = -0.3;
  b.box('wood', 0, py + wh / 2, rz, w, wh, rd);
  for (let y = 0.25; y < wh; y += 0.3)
    b.box('trunk', 0, py + y, rz + rd / 2 + 0.01, w, 0.025, 0.02);
  for (const u of [-0.45, -0.15, 0.15, 0.45]) b.cyl('trunk', u * w, py, d / 2 - 0.1, 0.06, wh, 6);
  for (const [u, dw] of [
    [-1 / 3, 0.48],
    [0, 0.66],
    [1 / 3, 0.48],
  ] as const)
    b.box('door', u * w, py + 0.6, rz + rd / 2 + 0.02, dw, 1.2, 0.03);
  b.box('timber', 0, py / 2, d / 2 + 0.2, 0.9, 0.08, 0.35);
  gable(b, tex('timber', 'roof'), 'wood', w, d, py + wh, 1.15, 0.35);
  if (rng() < 0.6) b.sphere('roof3', w / 2 - 0.2, py + 0.22, d / 2 - 0.2, 0.16, 0.2, 0.16, 8);
}

/** A highland rice granary ("kho lúa"): a small hut on tall posts with round rat guards, a notched ladder, a steep thatch. */
function granary(b: Builder, h: VillageHouse): void {
  const { w, d } = h;
  const fy = 1.0;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = (sx * (w - 0.3)) / 2;
      const z = (sz * (d - 0.3)) / 2;
      b.cyl('trunk', x, 0, z, 0.07, fy, 6);
      b.cyl('wood', x, fy - 0.22, z, 0.2, 0.05, 10);
    }
  b.box('timber', 0, fy + 0.04, 0, w - 0.1, 0.08, d - 0.1);
  b.box('wood', 0, fy + 0.08 + 0.42, 0, w - 0.3, 0.84, d - 0.3);
  b.box('door', 0, fy + 0.08 + 0.4, (d - 0.3) / 2 + 0.02, 0.38, 0.46, 0.03);
  axeRoof(b, THATCH[h.roof % 2] ?? 'wall3', w - 0.3, d - 0.3, fy + 0.92, 1.25, 0.28, 0.25);
  logLadder(b, 0, (d - 0.3) / 2, (d - 0.3) / 2 + 0.4, fy + 0.06);
}

/**
 * The village's wet rice (V26-112, owner: «nằm trong phần đất trồng màu nâu như ở cối xây gió»): each plot a floor of
 * brown farmland like the farm's paddies by the windmill, its fields sheets of water inside low earth rims, the rice in
 * rows (young, lush or ripe).
 */
function villagePaddies(b: Builder, rng: () => number): void {
  for (const p of VILLAGE.ricePlots) {
    b.push(p.x, 0, p.z, p.ry);
    b.box(tex('roof3', 'grass'), 0, 0.006, 0, p.w, 0.012, p.d);
    b.pop();
  }
  VILLAGE.paddies.forEach((p, i) => {
    b.push(p.x, 0, p.z, p.ry);
    for (const s of [-1, 1]) {
      b.box('roof3', 0, 0.05, (s * p.d) / 2, p.w, 0.1, 0.14);
      b.box('roof3', (s * p.w) / 2, 0.05, 0, 0.14, 0.1, p.d);
    }
    b.box('roof4', 0, 0.035, 0, p.w - 0.1, 0.02, p.d - 0.1);
    // 0 just planted (short, sparse, the water showing), 1 – 2 lush green, 3 ripening gold; a grown field is a carpet of
    // leaves with tufts standing out of it (cheap: one box and a few cones per field)
    const stage = i % 9 === 4 ? 3 : i % 6 === 1 ? 0 : 1 + (i % 2);
    const key = stage === 3 ? 'wall3' : stage === 0 ? 'leaf2' : i % 2 ? 'leaf' : 'leaf2';
    if (stage) b.box(key, 0, 0.2, 0, p.w - 0.42, 0.04, p.d - 0.42);
    const step = stage === 0 ? 0.42 : 0.55;
    const hh = stage === 0 ? 0.22 : stage === 3 ? 0.42 : 0.36;
    for (let x = -p.w / 2 + 0.3; x < p.w / 2 - 0.2; x += step)
      for (let z = -p.d / 2 + 0.3; z < p.d / 2 - 0.2; z += step) {
        const k = 0.85 + rng() * 0.3;
        b.cone(
          key,
          x + (rng() - 0.5) * 0.08,
          0.03,
          z,
          (stage ? 0.2 : 0.12) * k,
          hh * k,
          5,
          rng() * 3,
        );
        // (perf 2026-12-10: the ripe ear a small block, not a sphere — 12 triangles instead of 60)
        if (stage === 3) b.box('flower2', x, 0.03 + hh * k * 0.85, z, 0.1, 0.14, 0.1);
      }
    b.pop();
  });
  // life in the fields: egrets, farmers in conical hats, a scarecrow or two
  const spot = (i: number, u: number, v: number): [number, number, number] => {
    const p = VILLAGE.paddies[i % VILLAGE.paddies.length];
    if (!p) return [0, 0, 0];
    const lx = u * p.w;
    const lz = v * p.d;
    return [
      p.x + lx * Math.cos(p.ry) + lz * Math.sin(p.ry),
      p.z - lx * Math.sin(p.ry) + lz * Math.cos(p.ry),
      p.ry,
    ];
  };
  for (let i = 2; i < VILLAGE.paddies.length; i += 7) {
    const [x, z, ry] = spot(i, 0.2 - (i % 3) * 0.2, 0.15);
    egret(b, x, z, ry + i);
  }
  for (const i of [5, 23, 41]) {
    const [x, z, ry] = spot(i, 0.1, -0.1);
    farmer(b, x, z, ry + 0.4);
  }
  for (const i of [12, 50]) {
    const [x, z] = spot(i, 0, 0);
    scarecrow(b, x, z);
  }
}

/**
 * The trails: packed brown earth along polylines (V26-111: «màu nâu như đất thật», not the town's paving) — a darker,
 * wider edge under a grained top, a disc at each bend so the turns stay round.
 */
function trails(b: Builder): void {
  const top = tex('earth', 'grass');
  for (const [key, grow, y] of [
    ['earth2', 0.3, 0.0012],
    [top, 0, 0.0032],
  ] as const)
    for (const t of VILLAGE.trails) {
      const w = t.w + grow;
      t.pts.forEach(([x, z], i) => {
        const n = t.pts[i + 1];
        if (n) {
          const len = Math.hypot(n[0] - x, n[1] - z);
          b.box(
            key,
            (x + n[0]) / 2,
            y,
            (z + n[1]) / 2,
            w,
            0.002,
            len,
            Math.atan2(n[0] - x, n[1] - z),
            0.5,
          );
        }
        if (i > 0 && n) b.disc(key, x, y + 0.0011, z, w / 2, 12, 0.5);
      });
    }
}

/**
 * V26-110: the raised stone pad under a house (in the house's frame): a kerb all round, a paved top, steps before the door
 * and flower pots on its front corners.
 */
function housePad(b: Builder, h: VillageHouse, rng: () => number): void {
  const P = VILLAGE_PAD;
  const pw = h.w + 2 * P.side;
  const pd = h.d + P.back + P.front;
  const oz = (P.front - P.back) / 2;
  b.box('kerb', 0, (P.h - 0.03) / 2, oz, pw, P.h - 0.03, pd);
  b.box(tex('stone', 'paving'), 0, P.h - 0.02, oz, pw - 0.14, 0.04, pd - 0.14, 0, 0.5);
  const fz = oz + pd / 2;
  b.box('kerb', 0, P.h / 4, fz + 0.14, 1.1, P.h / 2, 0.28);
  for (const s of [-1, 1]) {
    const px = s * (pw / 2 - 0.25);
    b.cyl('roof3', px, P.h, fz - 0.25, 0.15, 0.22, 8, 0.8);
    b.sphere(
      `flower${1 + ((h.roof + (s > 0 ? 1 : 0)) % 4)}`,
      px,
      P.h + 0.3,
      fz - 0.25,
      0.2,
      0.15,
      0.2,
      7,
    );
    if (rng() < 0.5)
      b.sphere('leaf', s * (pw / 2 - 0.3), P.h + 0.22, oz - pd / 2 + 0.3, 0.26, 0.24, 0.26, 7);
  }
}

/** V26-110: a riverside hut on short posts, its deck behind it out over the water and a boat moored at the deck's end. */
function riverHut(b: Builder, h: VillageHut, rng: () => number): void {
  const { w, d } = h;
  const fy = 0.32;
  b.push(h.x, 0, h.z, h.ry);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.box('trunk', sx * (w / 2 - 0.1), fy / 2, sz * (d / 2 - 0.1), 0.1, fy, 0.1);
  b.box('timber', 0, fy, 0, w, 0.06, d);
  const rd = d - 0.45;
  const rz = -0.12;
  b.box('wood', 0, fy + 0.5, rz, w - 0.2, 1.0, rd);
  for (let u = -w / 2 + 0.25; u < w / 2 - 0.15; u += 0.26)
    b.box('trunk', u, fy + 0.5, rz + rd / 2 + 0.01, 0.025, 1.0, 0.02);
  b.box('door', 0, fy + 0.42, rz + rd / 2 + 0.03, 0.46, 0.8, 0.03);
  b.push(0, 0, rz);
  hipRoof(b, THATCH[Math.round(h.x) & 1] ?? 'wall3', w - 0.2, rd, fy + 1.0, 0.8, 0.32);
  b.pop();
  // the deck behind, out over the water
  const z0 = -d / 2;
  const z1 = -d / 2 - h.deck;
  const dw = Math.min(w * 0.8, 1.3);
  for (let u = z0 - 0.12; u > z1 + 0.05; u -= 0.24) b.box('wood', 0, 0.2, u, dw, 0.04, 0.2);
  for (const u of [z0 - 0.25, z1 + 0.12])
    for (const s of [-1, 1]) b.box('trunk', s * (dw / 2 - 0.05), -0.05, u, 0.1, 0.52, 0.1);
  b.cyl('trunk', dw / 2 + 0.05, 0, z1 + 0.15, 0.05, 0.45, 6);
  b.push(dw / 2 + 0.55, RIVER_WATER_Y, z1 + 0.35, (rng() - 0.5) * 0.2);
  rowBoat(b, rng, 1.9);
  b.pop();
  // a fish trap and a basket by the door
  b.sphere('wall3', w / 2 - 0.25, fy + 0.16, d / 2 - 0.2, 0.16, 0.16, 0.16, 7);
  b.pop();
}

/** V26-110: a clump of round bushes (three or four of them), flowers dotted over it when `f` > 0. */
function bush(b: Builder, d: VillageBush, rng: () => number): void {
  const keys = ['hedge', 'leaf', 'leaf2', 'pine'] as const;
  const n = d.r > 0.6 ? 4 : 3;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + rng();
    const rr = d.r * 0.4;
    const s = d.r * (0.7 + rng() * 0.15);
    b.sphere(
      keys[(k + Math.round(d.x)) & 3] ?? 'leaf',
      d.x + Math.cos(a) * rr,
      s * 0.85,
      d.z + Math.sin(a) * rr,
      s,
      s * 0.95,
      s,
      // (perf 2026-12-10: 6 segments, not 7 — the village has ≈ 250 bushes)
      6,
    );
  }
  if (d.f > 0)
    for (let k = 0; k < 6; k++) {
      const a = rng() * Math.PI * 2;
      const rr = d.r * (0.3 + rng() * 0.5);
      // (perf 2026-12-10: each flower a small block — 12 triangles instead of a 60-triangle sphere)
      b.box(
        `flower${1 + ((d.f - 1) % 4)}`,
        d.x + Math.cos(a) * rr,
        d.r * (1.15 + rng() * 0.3),
        d.z + Math.sin(a) * rr,
        0.13,
        0.11,
        0.13,
      );
    }
}

/** V26-110: an areca palm ("cây cau"): a slender ringed trunk, leaning a little, a crown of drooping fronds. */
function palm(b: Builder, p: VillagePalm, rng: () => number): void {
  const H = 3.1 * p.s;
  const lean = rng() * Math.PI * 2;
  const lx = Math.cos(lean) * 0.18;
  const lz = Math.sin(lean) * 0.18;
  // the trunk in three pieces, a little more off plumb each, a ring at each joint
  for (let k = 0; k < 3; k++) {
    const t0 = k / 3;
    b.cyl(
      'kerb',
      p.x + lx * t0 * t0,
      H * t0,
      p.z + lz * t0 * t0,
      0.08 - k * 0.012,
      H / 3 + 0.02,
      6,
      0.9,
    );
    b.cyl('stone', p.x + lx * t0 * t0, H * t0, p.z + lz * t0 * t0, 0.09 - k * 0.012, 0.04, 6);
  }
  const tx = p.x + lx;
  const tz = p.z + lz;
  b.cyl('leaf2', tx, H - 0.05, tz, 0.07, 0.4, 6, 0.8);
  const n = 8;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + rng() * 0.4;
    const len = (1.05 + rng() * 0.3) * p.s;
    b.push(tx, H + 0.3, tz, a);
    const t1 = -0.35 + rng() * 0.2;
    const t2 = 0.45 + rng() * 0.25;
    const l1 = len * 0.55;
    const l2 = len * 0.5;
    boxX(
      b,
      k % 2 ? 'leaf' : 'hedge',
      0,
      -Math.sin(t1) * l1 * 0.5,
      Math.cos(t1) * l1 * 0.5,
      0.34,
      0.03,
      l1,
      t1,
    );
    const ey = -Math.sin(t1) * l1;
    const ez = Math.cos(t1) * l1;
    boxX(
      b,
      k % 2 ? 'leaf' : 'hedge',
      0,
      ey - Math.sin(t2) * l2 * 0.5,
      ez + Math.cos(t2) * l2 * 0.5,
      0.26,
      0.03,
      l2,
      t2,
    );
    b.pop();
  }
}

/**
 * The riverside village: the lane's north path, houses of five styles on stone pads (V26-114: Central-Highlands wooden
 * houses, no yards), riverside huts, paddies, plots,
 * haystacks, bamboo, bushes and areca palms (its round trees are the town's).
 */
function buildVillage(b: Builder, rng: () => number): void {
  trails(b);
  VILLAGE.houses.forEach((h) => {
    b.push(h.x, 0, h.z, h.ry);
    housePad(b, h, rng);
    b.push(0, VILLAGE_PAD.h, 0);
    // (V26-114) the five styles drawn as Central-Highlands / country wooden houses: a longhouse on stilts, a stilt house
    // under an axe-blade thatch, a wooden three-bay house, a log house under thatch, a rice granary
    if (h.style === 'stilt') longHouse(b, h);
    else if (h.style === 'thatch') highlandStilt(b, h, rng);
    else if (h.style === 'tile') woodenHouse(b, h, rng);
    else if (h.style === 'granary') granary(b, h);
    else cabin(b, h.w, h.d, THATCH[h.roof % 2] ?? 'wall3', rng, false);
    b.pop();
    b.pop();
  });
  for (const h of VILLAGE.huts) riverHut(b, h, rng);
  villagePaddies(b, rng);
  for (const p of VILLAGE.plots) {
    b.push(p.x, 0, p.z, p.ry);
    plot(b, { x: 0, z: 0, w: p.w, d: p.d }, rng);
    b.pop();
  }
  for (const d of VILLAGE.stacks) haystack(b, d);
  for (const d of VILLAGE.bamboo) bamboo(b, d, rng);
  for (const d of VILLAGE.bushes) bush(b, d, rng);
  for (const p of VILLAGE.palms) palm(b, p, rng);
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
  buildOutcrops(b, rng);
  yield;
  buildBanks(b, rng);
  for (const br of RIVER_BRIDGES) bridge(b, br);
  waterWheel(b);
  jettyAndBoat(b, rng);
  buildFarmLake(b, rng);
  yield;
  buildVillage(b, rng);
}
