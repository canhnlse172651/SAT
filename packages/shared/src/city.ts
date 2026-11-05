/**
 * Module 019 / 020 (V26-45, V26-46, V26-47): the fixed plan of the S26 town (019 §7 "Bản đồ thành phố") and its walkable
 * surface (REQ-12) — pure data, no three.js, the same for every HV and workspace (AC-4.2). Map units: x to the east, z to
 * the south (towards the viewer), ground at y = 0.
 *
 * Streets run on a rectilinear grid; each street is a cobbled carriageway (half width 1.0) with a raised paved sidewalk on
 * both sides (to 1.9 from the centre line). Two places are bigger than a block (V26-47): the **central park** covers the
 * 2 × 2 blocks around (0, 0) — no street crosses it; the plaza with the tiered fountain is its centre and the start point —
 * and the **Khu trò chơi** lot covers 2 blocks across the street north-east of it, with the five game buildings around a
 * courtyard and an arched gate facing the park. The shop (Cửa hàng) stands on the same street just west of the lot.
 */
import { z } from 'zod';

/** The §7 buildings of S26, in §7 order (019 AC-4.2). */
export const CITY_ITEM_IDS = ['runner', 'quiz', 'store', 'soon1', 'soon2', 'soon3'] as const;
export type CityItemId = (typeof CITY_ITEM_IDS)[number];

/** Half width of the carriageway / of the whole street (carriageway + sidewalks). */
export const ROAD_HALF = 1.0;
export const STREET_HALF = 1.9;
/** Centre lines of the north–south (x = …) and east–west (z = …) streets of the whole drawn town. */
export const X_STREETS = [-40, -30, -20, -10, 0, 10, 20, 30, 40] as const;
export const Z_STREETS = [-42, -32, -22, -10, 0, 10, 20, 30, 40] as const;

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** The drawn town (outer sidewalk edges) and its walkable core (V26-45: the streets around the buildings). */
export const TOWN: Rect = { x0: -41.9, x1: 41.9, z0: -43.9, z1: 41.9 };
export const WALK: Rect = { x0: -21.9, x1: 21.9, z0: -23.9, z1: 21.9 };
/** Half size of the square the walk grid covers (it contains `WALK`). */
export const WALK_EDGE = 23.9;

/** Street centre lines bounding the central park and the Khu trò chơi lot (V26-47): no street crosses them. */
export const PARK_BLOCK: Rect = { x0: -10, x1: 10, z0: -10, z1: 10 };
export const LOT_BLOCK: Rect = { x0: 0, x1: 20, z0: -22, z1: -10 };

/** The park inside its sidewalks: ±PARK_IN around (0, 0). */
export const PARK_IN = 10 - STREET_HALF;
export const PLAZA = { x: 0, z: 0, r: 3.6 } as const;
export const FOUNTAIN_R = 1.35;
/** Park paths: four promenades (half width) to the entrances, a ring path, a path to the corner facing the lot. */
export const PARK_PATHS = { promenade: 0.95, ring: 5.8, ringHalf: 0.42, diagonal: 0.62 } as const;
/** The pond (south-east), crossed by the ring path on a wooden bridge; the gazebo (north-west). */
export const POND = { x: 5, z: 5, r: 2.0 } as const;
export const GAZEBO = { x: -5.6, z: -5.6, r: 1.25 } as const;
/** Where the HV's chibi starts: the plaza, just south of the fountain, facing the viewer (AC-12.2). */
export const SPAWN = { x: 0, z: 2.5 } as const;

/** The Khu trò chơi lot inside its sidewalks, its gate (towards the park) and the carousel in the courtyard. */
export const LOT: Rect = { x0: 1.9, x1: 18.1, z0: -20.1, z1: -11.9 };
export const LOT_GATE = { x: 10, z: -11.9, half: 1.75 } as const;
export const CAROUSEL = { x: 12.1, z: -14.4, r: 1.05 } as const;
/** The courtyard (between the two front buildings) and the passage behind them (to the back row's doors). */
export const LOT_COURT: Rect = { x0: 6.2, x1: 13.8, z0: -16.95, z1: -12.15 };
export const LOT_PASSAGE: Rect = { x0: 2.1, x1: 17.9, z0: -16.95, z1: -14.75 };

export interface ItemPlan {
  /** Centre of the footprint. */
  x: number;
  z: number;
  /** Width (along x) and depth (along z). */
  w: number;
  d: number;
  /** The walkable point right in front of the door (§7 "điểm trước cửa"). */
  door: { x: number; z: number };
}

/** A building on the north side of street `street`, front and door facing it (+z); door point on the sidewalk. */
const front = (x: number, street: number, w: number, d = 3): ItemPlan => ({
  x,
  z: street - STREET_HALF - d / 2,
  w,
  d,
  door: { x, z: street - (ROAD_HALF + STREET_HALF) / 2 },
});
/** A building on the back row of the lot, front and door facing the courtyard (+z). */
const back = (x: number, w: number, doorX = x, d = 3): ItemPlan => ({
  x,
  z: LOT.z0 + d / 2,
  w,
  d,
  door: { x: doorX, z: -16.5 },
});

/** Fixed places of the §7 buildings (AC-4.2, V26-47): the five games in the lot, the shop west of it. */
export const ITEM_PLANS: Record<CityItemId, ItemPlan> = {
  runner: back(10, 5, 9.15),
  quiz: front(4, -10, 4, 2.6),
  store: front(-5, -10, 4),
  soon1: back(4.2, 3.6),
  soon2: back(15.8, 3.8),
  soon3: front(16, -10, 4, 2.6),
};

/** A circle that the chibi walks around (fountain, lamp posts, benches, planters, the carousel). */
export interface Obstacle {
  x: number;
  z: number;
  r: number;
}

/** Seeded random numbers: the same town for everyone (AC-4.2). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- streets ---------- */

export interface StreetSegment {
  /** 'x' = a north–south street at x = at, from z = from to z = to; 'z' = an east–west street at z = at. */
  axis: 'x' | 'z';
  at: number;
  from: number;
  to: number;
}

const inside = (r: Rect, x: number, z: number) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;

/** Every street segment between two crossings, except the ones inside the park and the lot (V26-47). */
export const STREET_SEGMENTS: readonly StreetSegment[] = (() => {
  const out: StreetSegment[] = [];
  const run = (axis: 'x' | 'z', lines: readonly number[], cross: readonly number[]) => {
    for (const at of lines) {
      let start: number | null = null;
      for (let i = 0; i < cross.length - 1; i++) {
        const a = cross[i] ?? 0;
        const b = cross[i + 1] ?? 0;
        const mid = (a + b) / 2;
        const [x, z] = axis === 'x' ? [at, mid] : [mid, at];
        const cut = inside(PARK_BLOCK, x, z) || inside(LOT_BLOCK, x, z);
        if (!cut && start === null) start = a;
        if (cut && start !== null) {
          out.push({ axis, at, from: start, to: a });
          start = null;
        }
      }
      if (start !== null) out.push({ axis, at, from: start, to: cross[cross.length - 1] ?? 0 });
    }
  };
  run('x', X_STREETS, Z_STREETS);
  run('z', Z_STREETS, X_STREETS);
  return out;
})();

const onSegment = (s: StreetSegment, x: number, z: number, half = STREET_HALF): boolean => {
  const [across, along] = s.axis === 'x' ? [x - s.at, z] : [z - s.at, x];
  return Math.abs(across) <= half && along >= s.from - STREET_HALF && along <= s.to + STREET_HALF;
};

/** True when (x, z) lies on the cobbles or a sidewalk of any street of the town. */
export function onStreet(x: number, z: number): boolean {
  return STREET_SEGMENTS.some((s) => onSegment(s, x, z));
}

/* ---------- street furniture of the core (drawn by city-art, avoided by the walk) ---------- */

export interface Furniture {
  kind: 'lamp' | 'bench' | 'planter';
  x: number;
  z: number;
  /** Rotation about y (benches face this way). */
  ry: number;
}

const within = (r: Rect, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;

/** Lamps, benches and tree planters of the walkable core: on the kerb edge of the sidewalks and around the plaza. */
export const FURNITURE: readonly Furniture[] = (() => {
  const out: Furniture[] = [];
  const edge = ROAD_HALF + 0.17;
  const keep = [
    ...Object.values(ITEM_PLANS).map((p) => p.door),
    { x: LOT_GATE.x, z: LOT_GATE.z + 0.5 },
    // the park's entrances, outside on its sidewalk
    { x: 0, z: -PARK_IN - 0.5 },
    { x: 0, z: PARK_IN + 0.5 },
    { x: -PARK_IN - 0.5, z: 0 },
    { x: PARK_IN + 0.5, z: 0 },
    { x: PARK_IN + 0.5, z: -PARK_IN - 0.5 },
  ];
  const clear = (x: number, z: number) => keep.every((d) => Math.hypot(d.x - x, d.z - z) > 1.6);
  const crossings = (s: StreetSegment) => (s.axis === 'x' ? Z_STREETS : X_STREETS);
  let n = 0;
  for (const s of STREET_SEGMENTS) {
    const mid = (s.from + s.to) / 2;
    const [mx, mz] = s.axis === 'x' ? [s.at, mid] : [mid, s.at];
    if (!within(WALK, mx, mz)) continue;
    for (let along = s.from + 2.5; along <= s.to - 2.5 + 1e-6; along += 5) {
      if (crossings(s).some((c) => Math.abs(c - along) < 2.6)) continue;
      const side = n % 2 ? 1 : -1;
      const kind: Furniture['kind'] = n % 3 === 1 ? 'planter' : 'lamp';
      n += 1;
      const [x, z] = s.axis === 'x' ? [s.at + side * edge, along] : [along, s.at + side * edge];
      if (within(WALK, x, z) && clear(x, z)) out.push({ kind, x, z, ry: 0 });
    }
  }
  // the plaza: on three diagonals a bench facing the fountain with a lamp behind it (the fourth is the path to the lot)
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    if (Math.cos(a) > 0 && Math.sin(a) < 0) continue;
    out.push({ kind: 'lamp', x: Math.cos(a) * 3.45, z: Math.sin(a) * 3.45, ry: 0 });
    out.push({
      kind: 'bench',
      x: Math.cos(a) * 2.95,
      z: Math.sin(a) * 2.95,
      ry: Math.atan2(-Math.cos(a), -Math.sin(a)),
    });
  }
  return out;
})();

/** The decorative obstacles the chibi walks around (AC-12.4). */
export const OBSTACLES: readonly Obstacle[] = [
  { x: PLAZA.x, z: PLAZA.z, r: FOUNTAIN_R + 0.12 },
  { x: CAROUSEL.x, z: CAROUSEL.z, r: CAROUSEL.r + 0.1 },
  ...FURNITURE.map((f) => ({
    x: f.x,
    z: f.z,
    r: f.kind === 'lamp' ? 0.13 : f.kind === 'bench' ? 0.55 : 0.36,
  })),
];

/* ---------- the walkable surface (§7 "Mặt đi được") ---------- */

/** Size of a walk cell and the room the chibi keeps from anything it cannot walk on (map units). */
export const CELL = 0.2;
export const CHIBI_RADIUS = 0.22;

/** True when (x, z) is on one of the park's paved paths or the plaza (the bridge is part of the ring path). */
export function onParkPath(x: number, z: number): boolean {
  if (Math.abs(x) > PARK_IN || Math.abs(z) > PARK_IN) return false;
  const r = Math.hypot(x - PLAZA.x, z - PLAZA.z);
  if (r <= PLAZA.r) return true;
  const P = PARK_PATHS;
  if (Math.abs(x) <= P.promenade || Math.abs(z) <= P.promenade) return true;
  if (Math.abs(r - P.ring) <= P.ringHalf) return true;
  // the path to the corner facing the lot (north-east), and the short spur to the gazebo's steps (north-west)
  if (x > 0 && z < 0 && Math.abs(x + z) <= P.diagonal * Math.SQRT2) return true;
  if (
    x < 0 &&
    z < 0 &&
    Math.abs(x - z) <= 0.5 * Math.SQRT2 &&
    r >= P.ring - P.ringHalf &&
    r <= Math.hypot(GAZEBO.x, GAZEBO.z) - GAZEBO.r + 0.1
  )
    return true;
  return false;
}

/** True when (x, z) is on the paving of the Khu trò chơi lot: courtyard, the passage behind the front buildings, gate. */
export function onLotPaving(x: number, z: number): boolean {
  if (within(LOT_COURT, x, z) || within(LOT_PASSAGE, x, z)) return true;
  return Math.abs(x - LOT_GATE.x) <= LOT_GATE.half && z >= LOT_COURT.z1 - 0.1 && z <= LOT.z1 + 0.05;
}

/** True when (x, z) lies on a surface of the walkable core, before keeping clear of obstacles and edges. */
export function onWalkSurface(x: number, z: number): boolean {
  if (!within(WALK, x, z)) return false;
  return onStreet(x, z) || onParkPath(x, z) || onLotPaving(x, z);
}

/** @deprecated V26-45 names, kept until the web town moves to the V26-47 plan (T024). */
export const PITCH = 10;
export const STREETS = X_STREETS;
export const WALK_STREETS = [-20, -10, 0, 10, 20] as const;
export const TOWN_EDGE = TOWN.x1;
export const PARK = { x: POND.x, z: POND.z, pond: POND.r, ring: POND.r + 0.05, path: 0.32 } as const;

export interface WalkGrid {
  /** Cells per side; cell (i, j) covers x = -WALK_EDGE + i * CELL … */
  n: number;
  /** 1 = the chibi can stand here (surface, clear of obstacles and edges). */
  ok: Uint8Array;
}

const toCell = (v: number): number => Math.floor((v + WALK_EDGE) / CELL);
const cellCentre = (i: number): number => -WALK_EDGE + (i + 0.5) * CELL;

/** Rasterises the walkable surface, keeps the chibi radius clear of edges and obstacles. */
export function buildWalkGrid(obstacles: readonly Obstacle[] = OBSTACLES): WalkGrid {
  const n = Math.ceil((2 * WALK_EDGE) / CELL);
  const raw = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) {
    const z = cellCentre(j);
    for (let i = 0; i < n; i++) raw[j * n + i] = onWalkSurface(cellCentre(i), z) ? 1 : 0;
  }
  const ok = new Uint8Array(n * n);
  const reach = Math.ceil(CHIBI_RADIUS / CELL);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      if (!raw[j * n + i]) continue;
      let clear = true;
      for (let dj = -reach; dj <= reach && clear; dj++) {
        for (let di = -reach; di <= reach; di++) {
          if (Math.hypot(di, dj) * CELL > CHIBI_RADIUS + 1e-6) continue;
          const a = i + di;
          const b = j + dj;
          if (a < 0 || b < 0 || a >= n || b >= n || !raw[b * n + a]) {
            clear = false;
            break;
          }
        }
      }
      if (!clear) continue;
      const x = cellCentre(i);
      const z = cellCentre(j);
      if (obstacles.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + CHIBI_RADIUS)) continue;
      ok[j * n + i] = 1;
    }
  }
  return { n, ok };
}

export function isWalkable(g: WalkGrid, x: number, z: number): boolean {
  const i = toCell(x);
  const j = toCell(z);
  return i >= 0 && j >= 0 && i < g.n && j < g.n && g.ok[j * g.n + i] === 1;
}

/** The walkable point closest to (x, z) — the point itself when it is walkable (AC-12.5). */
export function nearestWalkable(g: WalkGrid, x: number, z: number): { x: number; z: number } {
  if (isWalkable(g, x, z)) return { x, z };
  const ci = Math.min(g.n - 1, Math.max(0, toCell(x)));
  const cj = Math.min(g.n - 1, Math.max(0, toCell(z)));
  let best: { x: number; z: number } | null = null;
  let bestD = Infinity;
  for (let r = 0; r < g.n; r++) {
    if (best && (r - 1) * CELL > bestD) break;
    for (let dj = -r; dj <= r; dj++) {
      for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const i = ci + di;
        const j = cj + dj;
        if (i < 0 || j < 0 || i >= g.n || j >= g.n || !g.ok[j * g.n + i]) continue;
        const px = cellCentre(i);
        const pz = cellCentre(j);
        const d = Math.hypot(px - x, pz - z);
        if (d < bestD) {
          bestD = d;
          best = { x: px, z: pz };
        }
      }
    }
  }
  return best ?? { x: SPAWN.x, z: SPAWN.z };
}

/** True when the straight segment a → b stays on walkable cells. */
function clearLine(g: WalkGrid, ax: number, az: number, bx: number, bz: number): boolean {
  const len = Math.hypot(bx - ax, bz - az);
  const steps = Math.max(1, Math.ceil(len / (CELL * 0.5)));
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    if (!isWalkable(g, ax + (bx - ax) * t, az + (bz - az) * t)) return false;
  }
  return true;
}

export interface WalkPath {
  points: { x: number; z: number }[];
  /** Length of the smoothed path and of the raw grid path (QA, AC-12.4). */
  length: number;
  grid: number;
}

/**
 * The route from a to b over walkable cells (AC-12.4): A* on the 8-connected grid (no corner cutting), then
 * line-of-sight smoothing, so the route hugs the shortest one. Both ends must be walkable (use `nearestWalkable`).
 */
export function findPath(
  g: WalkGrid,
  a: { x: number; z: number },
  b: { x: number; z: number },
): WalkPath {
  const n = g.n;
  const start = toCell(a.z) * n + toCell(a.x);
  const goal = toCell(b.z) * n + toCell(b.x);
  const direct = Math.hypot(b.x - a.x, b.z - a.z);
  if (start === goal || clearLine(g, a.x, a.z, b.x, b.z))
    return { points: [a, b], length: direct, grid: direct };
  const gScore = new Float32Array(n * n).fill(Infinity);
  const came = new Int32Array(n * n).fill(-1);
  const closed = new Uint8Array(n * n);
  const gi = goal % n;
  const gj = Math.floor(goal / n);
  const h = (c: number) => {
    const dx = Math.abs((c % n) - gi);
    const dz = Math.abs(Math.floor(c / n) - gj);
    return (dx + dz + (Math.SQRT2 - 2) * Math.min(dx, dz)) * CELL;
  };
  // binary heap of [f, cell]
  const heapF: number[] = [];
  const heapC: number[] = [];
  const push = (f: number, c: number) => {
    let k = heapF.length;
    heapF.push(f);
    heapC.push(c);
    while (k > 0) {
      const p = (k - 1) >> 1;
      if ((heapF[p] ?? 0) <= f) break;
      heapF[k] = heapF[p] ?? 0;
      heapC[k] = heapC[p] ?? 0;
      k = p;
    }
    heapF[k] = f;
    heapC[k] = c;
  };
  const pop = (): number => {
    const top = heapC[0] ?? -1;
    const lastF = heapF.pop() ?? 0;
    const lastC = heapC.pop() ?? 0;
    if (heapF.length) {
      let k = 0;
      for (;;) {
        const l = 2 * k + 1;
        const r = l + 1;
        let m = k;
        let mf = lastF;
        if (l < heapF.length && (heapF[l] ?? 0) < mf) {
          m = l;
          mf = heapF[l] ?? 0;
        }
        if (r < heapF.length && (heapF[r] ?? 0) < mf) m = r;
        if (m === k) break;
        heapF[k] = heapF[m] ?? 0;
        heapC[k] = heapC[m] ?? 0;
        k = m;
      }
      heapF[k] = lastF;
      heapC[k] = lastC;
    }
    return top;
  };
  gScore[start] = 0;
  push(h(start), start);
  const ok = g.ok;
  while (heapF.length) {
    const c = pop();
    if (c === goal) break;
    if (closed[c]) continue;
    closed[c] = 1;
    const ci = c % n;
    const cj = Math.floor(c / n);
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const i = ci + di;
        const j = cj + dj;
        if (i < 0 || j < 0 || i >= n || j >= n) continue;
        const nc = j * n + i;
        if (!ok[nc] || closed[nc]) continue;
        if (di && dj && (!ok[cj * n + i] || !ok[j * n + ci])) continue;
        const cost = (gScore[c] ?? 0) + (di && dj ? Math.SQRT2 : 1) * CELL;
        if (cost < (gScore[nc] ?? Infinity)) {
          gScore[nc] = cost;
          came[nc] = c;
          push(cost + h(nc), nc);
        }
      }
    }
  }
  if (came[goal] === -1) return { points: [a], length: 0, grid: 0 };
  const cells: number[] = [];
  for (let c = goal; c !== -1 && c !== start; c = came[c] ?? -1) cells.push(c);
  cells.reverse();
  const raw = [
    a,
    ...cells.slice(0, -1).map((c) => ({ x: cellCentre(c % n), z: cellCentre(Math.floor(c / n)) })),
    b,
  ];
  // string pulling: from each anchor, jump to the farthest point still in line of sight
  const points = [a];
  let k = 0;
  while (k < raw.length - 1) {
    let next = k + 1;
    for (let m = raw.length - 1; m > k + 1; m--) {
      const p = raw[k];
      const q = raw[m];
      if (p && q && clearLine(g, p.x, p.z, q.x, q.z)) {
        next = m;
        break;
      }
    }
    const p = raw[next];
    if (p) points.push(p);
    k = next;
  }
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1];
    const q = points[i];
    if (p && q) length += Math.hypot(q.x - p.x, q.z - p.z);
  }
  return { points, length, grid: gScore[goal] ?? length };
}

/* ---------- walking, metres (019 AC-12.7, 020 §7) ---------- */

/** Walking speed of every chibi (map units / s): the plaza → the farthest door takes about 6 s (019 AC-12.7). */
export const WALK_SPEED = 4.6;
/** The chibi is drawn at this scale of an 011 figure (2.3 units tall). */
export const FIGURE_SCALE = 0.72;
/** A map metre (020 §7) = the height of a standing chibi, in map units. */
export const METRE = 2.3 * FIGURE_SCALE;
/** Two chibis are "near" at 3 map metres or less (020 §7, AC-6.1). */
export const NEAR_METRES = 3;
export const NEAR_UNITS = NEAR_METRES * METRE;

export interface CityPoint {
  x: number;
  z: number;
}

/** Where a walk along `path` (started `elapsedMs` ago at the walking speed) is now; heading 0 = towards +z. */
export function positionAt(
  path: readonly CityPoint[],
  elapsedMs: number,
): { x: number; z: number; walking: boolean; heading: number } {
  const first = path[0] ?? SPAWN;
  let left = (Math.max(0, elapsedMs) / 1000) * WALK_SPEED;
  let heading = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1] ?? first;
    const b = path[i] ?? first;
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    if (len < 1e-9) continue;
    heading = Math.atan2(b.x - a.x, b.z - a.z);
    if (left < len || (left === len && i < path.length - 1)) {
      const k = left / len;
      return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, walking: true, heading };
    }
    left -= len;
  }
  const last = path[path.length - 1] ?? first;
  return { x: last.x, z: last.z, walking: false, heading };
}

/* ---------- messages (020 REQ-5) ---------- */

export const CITY_MESSAGE_MAX = 200;
/** Speech bubbles show this many characters, then "…" (AC-7.3). */
export const CITY_BUBBLE_MAX = 60;

const segmenter = (): Intl.Segmenter | null =>
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter('vi', { granularity: 'grapheme' })
    : null;

/** Visible characters (§7 "Ký tự"): a letter with its marks, a Hanzi, an emoji count 1 each. */
export function visibleLength(text: string): number {
  const seg = segmenter();
  if (!seg) return [...text.normalize('NFC')].length;
  let n = 0;
  for (const part of seg.segment(text)) if (part.segment) n++;
  return n;
}

/** The first `max` visible characters of `text`. */
export function clampVisible(text: string, max: number): string {
  const seg = segmenter();
  const parts = seg ? [...seg.segment(text)].map((s) => s.segment) : [...text];
  return parts.length <= max ? text : parts.slice(0, max).join('');
}

/** A message as received: trimmed, 1 – 200 visible characters (AC-5.1, AC-5.2). */
export const cityTextSchema = z
  .string()
  .max(CITY_MESSAGE_MAX * 16)
  .transform((s) => s.trim())
  .refine(
    (s) => s.length > 0 && visibleLength(s) <= CITY_MESSAGE_MAX,
    'Tin nhắn phải có từ 1 đến 200 ký tự.',
  );

/* ---------- requests (validated on the server — NFR-5) ---------- */

const coord = z.number().finite().min(-60).max(60);
const cid = z.string().min(1).max(64);
/** Another player: a real HV (object id) or a dev bot (`bot-<n>`, dev / test only). */
export const cityPlayerId = z.string().regex(/^([a-f0-9]{24}|bot-\d{1,4})$/i, 'Invalid id');

export const cityStreamQuerySchema = z.strictObject({
  /** One id per page load: the same tab reconnecting resumes, another tab takes over (AC-1.7). */
  tab: z.string().min(1).max(64),
  mode: z.enum(['3d', '2d']).default('3d'),
  /** Where the HV's chibi stands (a door point on return, the plaza, or the spot on reconnect). */
  x: z.coerce.number().finite().min(-60).max(60).optional(),
  z: z.coerce.number().finite().min(-60).max(60).optional(),
  /** "Dùng ở đây": take the city back from another tab or device. */
  takeover: z.enum(['1']).optional(),
});
export type CityStreamQuery = z.infer<typeof cityStreamQuerySchema>;

export const cityCidBodySchema = z.strictObject({ cid });
export const cityMoveBodySchema = z.union([
  z.strictObject({ cid, to: z.strictObject({ x: coord, z: coord }) }),
  z.strictObject({ cid, stop: z.literal(true) }),
]);
export const cityTextBodySchema = z.strictObject({
  cid,
  text: z.string().max(CITY_MESSAGE_MAX * 16),
});
export const cityInviteBodySchema = z.strictObject({ cid, to: cityPlayerId });
export const cityBlockBodySchema = z.strictObject({
  userId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid id'),
});

/* ---------- what the server sends (events of GET /api/city/stream, REST answers) ---------- */

export interface CityWalk {
  path: CityPoint[];
  /** Milliseconds since the walk started, at the moment the server sent it. */
  elapsed: number;
}

export interface CityPlayer {
  id: string;
  name: string;
  /** 011 figure code, or null = the default figure. */
  figure: string | null;
  mode: '3d' | '2d';
  walk: CityWalk;
  busy: boolean;
}

export interface CityChannelMessage {
  id: string;
  userId: string;
  name: string;
  text: string;
  /** ISO time sent (server clock). */
  at: string;
}

export interface CityBlock {
  userId: string;
  name: string;
  at: string;
}

export interface CityMe {
  rulesAccepted: boolean;
  blocks: CityBlock[];
}

export type CityEvent =
  | { type: 'hello'; cid: string; me: string; now: number; players: CityPlayer[]; you: CityPlayer }
  | { type: 'tick'; now: number }
  | { type: 'join'; player: CityPlayer }
  | { type: 'leave'; id: string }
  | { type: 'move'; id: string; walk: CityWalk }
  | { type: 'busy'; id: string; busy: boolean }
  | { type: 'channel'; message: CityChannelMessage }
  | { type: 'purged'; userId: string }
  | { type: 'invite'; inviteId: string; from: { id: string; name: string }; expiresIn: number }
  | {
      type: 'inviteClosed';
      inviteId: string;
      reason: 'declined' | 'expired' | 'cancelled';
      /** Name of the other side (for "{Tên} đã từ chối lời mời."). */
      name: string;
    }
  | { type: 'chatOpen'; chatId: string; with: { id: string; name: string } }
  | { type: 'chatMessage'; chatId: string; from: string; text: string; at: string }
  | { type: 'chatClosed'; chatId: string; name: string }
  | { type: 'replaced' };

export const CITY_ERROR_CODES = {
  BUSY: 'CITY_BUSY',
  LEFT: 'CITY_LEFT',
  TOO_FAR: 'CITY_TOO_FAR',
  RATE_LIMITED: 'CITY_RATE_LIMITED',
  RULES: 'CITY_RULES',
  MESSAGE_INVALID: 'CITY_MESSAGE_INVALID',
  PARTNER_OFFLINE: 'CITY_PARTNER_OFFLINE',
  REPLACED: 'CITY_REPLACED',
  NOT_IN_CITY: 'CITY_NOT_IN_CITY',
} as const;

/* ---------- wording (020 §7, verbatim) ---------- */

export const CITY_TEXT = {
  online: (n: number): string => `Đang online: ${n}`,
  replaced: 'Bạn đang ở thành phố trên một thẻ hoặc thiết bị khác.',
  useHere: 'Dùng ở đây',
  chat: 'Trò chuyện',
  goTo: 'Đi tới',
  block: 'Chặn',
  close: 'Đóng',
  near: 'Ở gần',
  busy: 'Đang bận',
  playersTitle: 'Người chơi online',
  nobody: 'Chưa có ai khác trong thành phố.',
  leftCity: (name: string): string => `${name} đã rời thành phố.`,
  channel: 'Kênh chung',
  channelKept: 'Tin nhắn Kênh chung được giữ 24 giờ.',
  placeholder: 'Nhập tin nhắn…',
  counter: (n: number): string => `${n}/${CITY_MESSAGE_MAX}`,
  send: 'Gửi',
  blockedList: 'Danh sách chặn',
  you: 'Bạn',
  newMessages: 'Có tin nhắn mới',
  many: '99+',
  channelEmpty: 'Chưa có tin nhắn nào trong 24 giờ qua. Hãy chào mọi người!',
  channelFailed: 'Không tải được Kênh chung.',
  retry: 'Thử lại',
  lengthRule: 'Tin nhắn phải có từ 1 đến 200 ký tự.',
  filtered: 'Một số từ không phù hợp đã được thay bằng ***.',
  tooFast: (s: number): string => `Bạn gửi tin nhắn quá nhanh. Vui lòng chờ ${s} giây.`,
  sendFailed: 'Không gửi được tin nhắn. Vui lòng thử lại.',
  waiting: (name: string): string => `Đang chờ ${name} đồng ý…`,
  cancelInvite: 'Hủy lời mời',
  declined: (name: string): string => `${name} đã từ chối lời mời.`,
  expired: 'Lời mời đã hết hạn.',
  busyTry: (name: string): string => `${name} đang bận. Hãy thử lại sau.`,
  comeCloser: (name: string): string => `Hãy đến gần ${name} hơn để trò chuyện.`,
  invited: (name: string): string => `${name} muốn trò chuyện với bạn.`,
  accept: 'Đồng ý',
  decline: 'Từ chối',
  cancelled: 'Lời mời đã bị hủy.',
  chatWith: (name: string): string => `Trò chuyện với ${name}`,
  notKept: 'Cuộc trò chuyện này không được lưu lại.',
  end: 'Kết thúc',
  endConfirm: (name: string): string =>
    `Kết thúc trò chuyện với ${name}? Tin nhắn sẽ không được lưu lại.`,
  stay: 'Ở lại',
  leftChat: (name: string): string => `${name} đã rời cuộc trò chuyện.`,
  partnerOffline: (name: string): string => `${name} đang mất kết nối. Tin nhắn chưa được gửi.`,
  blockConfirm: (name: string): string =>
    `Chặn ${name}? Bạn sẽ không nhận lời mời trò chuyện và không thấy tin nhắn Kênh chung của người này nữa.`,
  cancel: 'Hủy',
  blocked: (name: string): string => `Đã chặn ${name}.`,
  unblock: 'Bỏ chặn',
  unblocked: (name: string): string => `Đã bỏ chặn ${name}.`,
  noBlocks: 'Bạn chưa chặn ai.',
  rulesTitle: 'Quy tắc trò chuyện',
  rulesOk: 'Tôi đã hiểu',
  lost: 'Mất kết nối. Đang kết nối lại…',
  gaveUp: 'Không kết nối được thành phố trực tuyến. Bạn vẫn dùng được bản đồ và trò chơi.',
} as const;

/** "Quy tắc trò chuyện" (020 §7, AC-8.1), verbatim and in order. */
export const CITY_RULES = [
  'Hãy lịch sự và tôn trọng mọi người. Không dùng lời lẽ thô tục, xúc phạm hay quấy rối.',
  'Không chia sẻ thông tin cá nhân như số điện thoại, địa chỉ, mật khẩu hay tài khoản mạng xã hội.',
  'Tin nhắn Kênh chung được mọi học viên trong thành phố đọc và được giữ 24 giờ. Trò chuyện riêng không được lưu lại.',
  'Từ ngữ không phù hợp sẽ tự động được thay bằng ***.',
  'Bạn có thể chặn người làm phiền mình bất cứ lúc nào bằng nút "Chặn".',
] as const;
