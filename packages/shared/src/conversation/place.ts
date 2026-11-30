/**
 * Module 022 — the 3D place of a topic story (V26-55 restaurant, generalised for every topic by V26-61): the floor plan
 * types, the walkable floor and its path finder (AC-16.3, AC-16.4), who stands where (`RoomState`) and the contract a
 * topic's place fulfils (`StoryRoom`). Units are the city's (`city.ts`): a standing chibi is `METRE` tall. x to the
 * right, z towards the camera (the front wall with the door); heading 0 = facing +z, `atan2(dx, dz)` like `positionAt`.
 */
import type { StoryScript } from './story.js';

export interface RoomBox {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
export interface RoomPoint {
  x: number;
  z: number;
}
export interface RoomSpot extends RoomPoint {
  heading: number;
}
export interface RoomDisc extends RoomPoint {
  r: number;
}

export type RoomPose = 'stand' | 'sit' | 'cook';
export interface Placement extends RoomSpot {
  pose: RoomPose;
}

/** Who stands where, and which props of the place are shown (dishes on your table, a box, a key card…). */
export interface RoomState<C extends string = string> {
  at: Readonly<Record<C, Placement>>;
  props: readonly string[];
}

export const place = (s: RoomSpot, pose: RoomPose = 'stand'): Placement => ({ ...s, pose });
export const spot = (x: number, z: number, heading: number): RoomSpot => ({ x, z, heading });
export const face = (from: RoomPoint, to: RoomPoint): number =>
  Math.atan2(to.x - from.x, to.z - from.z);

/**
 * The place of one topic story: its plan and the rules of its scripted moves. `characters` lists everyone drawn in the
 * place, `you` first; `meets` are the points where the HV talks; `stageMeets[k - 1]` is the meet point of stage k.
 */
export interface StoryRoom {
  box: RoomBox;
  inner: RoomBox;
  /**
   * Separate areas of one place (the hotel lobby and a guest room): only their floors are walkable and the camera shows the
   * area the HV is in. Absent = one area, `box` / `inner`.
   */
  areas?: readonly { box: RoomBox; inner: RoomBox }[];
  door: { x: number; half: number };
  /** Walking speed, map metres per second. */
  speed: number;
  blockers: readonly RoomBox[];
  characters: readonly string[];
  meets: Readonly<Record<string, RoomSpot>>;
  stageMeets: readonly string[];
  /** Where the HV is after k finished stages (index k; null = elsewhere in the place) — AC-14.4. */
  atAfter: readonly (string | null)[];
  start(): RoomState;
  /** Where the walking characters of a scripted move go (the scene walks them; AC-16.6). */
  moveWalks(move: string): { who: string; to: RoomSpot }[];
  /** The place after a scripted move. */
  applyMove(s: RoomState, move: string): RoomState;
  /** The HV (and a companion) at a meet point. */
  atMeet(s: RoomState, meet: string): RoomState;
}

/** The area of `room` that holds point `p` (the nearest one when between areas). */
export function areaOf(
  room: Pick<StoryRoom, 'box' | 'inner' | 'areas'>,
  p: RoomPoint,
): { box: RoomBox; inner: RoomBox } {
  const areas = room.areas ?? [{ box: room.box, inner: room.inner }];
  let best = areas[0] ?? { box: room.box, inner: room.inner };
  let bestD = Infinity;
  for (const a of areas) {
    const dx = Math.max(a.box.x0 - p.x, 0, p.x - a.box.x1);
    const dz = Math.max(a.box.z0 - p.z, 0, p.z - a.box.z1);
    const d = dx * dx + dz * dz;
    if (d < bestD) {
      bestD = d;
      best = a;
    }
  }
  return best;
}

/* ---------- walkable floor and path finding ---------- */

const CELL = 0.1;
/** The chibi's radius on the floor plus a small margin. */
const R = 0.25;

export interface RoomGrid {
  inner: RoomBox;
  nx: number;
  nz: number;
  /** 1 = the chibi can stand here. */
  ok: Uint8Array;
}

const cx = (g: RoomGrid, i: number) => g.inner.x0 + (i + 0.5) * CELL;
const cz = (g: RoomGrid, j: number) => g.inner.z0 + (j + 0.5) * CELL;

/** The walkable floor of `room`, with `extra` discs (other characters) as obstacles too (AC-16.4). */
export function buildGrid(
  room: Pick<StoryRoom, 'inner' | 'areas' | 'blockers'>,
  extra: readonly RoomDisc[] = [],
): RoomGrid {
  const inner = room.inner;
  const nx = Math.round((inner.x1 - inner.x0) / CELL);
  const nz = Math.round((inner.z1 - inner.z0) / CELL);
  const g: RoomGrid = { inner, nx, nz, ok: new Uint8Array(nx * nz) };
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const x = cx(g, i);
      const z = cz(g, j);
      if (x < inner.x0 + R || x > inner.x1 - R || z < inner.z0 + R || z > inner.z1 - R) continue;
      if (
        room.areas &&
        !room.areas.some(
          (a) =>
            x > a.inner.x0 + R && x < a.inner.x1 - R && z > a.inner.z0 + R && z < a.inner.z1 - R,
        )
      )
        continue;
      if (room.blockers.some((b) => x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R))
        continue;
      if (extra.some((d) => Math.hypot(x - d.x, z - d.z) < d.r + R)) continue;
      g.ok[j * nx + i] = 1;
    }
  return g;
}

const cellOf = (g: RoomGrid, x: number, z: number): number => {
  const i = Math.floor((x - g.inner.x0) / CELL);
  const j = Math.floor((z - g.inner.z0) / CELL);
  return i < 0 || j < 0 || i >= g.nx || j >= g.nz ? -1 : j * g.nx + i;
};

export function roomWalkable(g: RoomGrid, x: number, z: number): boolean {
  const c = cellOf(g, x, z);
  return c >= 0 && g.ok[c] === 1;
}

/** The point itself when walkable, else the centre of the nearest walkable cell (AC-16.3, as 019 AC-12.5). */
export function nearestRoomPoint(g: RoomGrid, p: RoomPoint): RoomPoint {
  if (roomWalkable(g, p.x, p.z)) return { x: p.x, z: p.z };
  let best = -1;
  let bestD = Infinity;
  for (let c = 0; c < g.ok.length; c++) {
    if (!g.ok[c]) continue;
    const d = (cx(g, c % g.nx) - p.x) ** 2 + (cz(g, Math.floor(c / g.nx)) - p.z) ** 2;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best < 0
    ? { x: p.x, z: p.z }
    : { x: cx(g, best % g.nx), z: cz(g, Math.floor(best / g.nx)) };
}

function clearLine(g: RoomGrid, a: RoomPoint, b: RoomPoint): boolean {
  const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (CELL / 2)));
  for (let k = 0; k <= steps; k++)
    if (!roomWalkable(g, a.x + ((b.x - a.x) * k) / steps, a.z + ((b.z - a.z) * k) / steps))
      return false;
  return true;
}

const lengthOf = (pts: readonly RoomPoint[]): number =>
  pts.reduce((n, p, i) => {
    const q = pts[i - 1];
    return q ? n + Math.hypot(p.x - q.x, p.z - q.z) : n;
  }, 0);

export interface RoomPath {
  points: RoomPoint[];
  /** Length of the smoothed path and of the raw grid path. */
  length: number;
  grid: number;
}

/**
 * The route from a to b over the walkable floor (AC-16.4): A* on the 8-connected grid (no corner cutting), then
 * line-of-sight smoothing so it hugs the shortest route. Both ends should be walkable (`nearestRoomPoint`).
 */
export function roomPath(g: RoomGrid, a: RoomPoint, b: RoomPoint): RoomPath {
  const from = { x: a.x, z: a.z };
  const to = { x: b.x, z: b.z };
  const direct = Math.hypot(to.x - from.x, to.z - from.z);
  if (clearLine(g, from, to)) return { points: [from, to], length: direct, grid: direct };
  const start = cellOf(g, from.x, from.z);
  const goal = cellOf(g, to.x, to.z);
  if (start < 0 || goal < 0) return { points: [from, to], length: direct, grid: direct };
  const n = g.ok.length;
  const gScore = new Float32Array(n).fill(Infinity);
  const came = new Int32Array(n).fill(-1);
  const closed = new Uint8Array(n);
  const heap: [number, number][] = [];
  const push = (f: number, c: number) => {
    heap.push([f, c]);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      const hp = heap[p] as [number, number];
      const hi = heap[i] as [number, number];
      if (hp[0] <= hi[0]) break;
      heap[p] = hi;
      heap[i] = hp;
      i = p;
    }
  };
  const pop = (): number => {
    const top = heap[0] as [number, number];
    const last = heap.pop() as [number, number];
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && (heap[l] as [number, number])[0] < (heap[m] as [number, number])[0])
          m = l;
        if (r < heap.length && (heap[r] as [number, number])[0] < (heap[m] as [number, number])[0])
          m = r;
        if (m === i) break;
        [heap[i], heap[m]] = [heap[m] as [number, number], heap[i] as [number, number]];
        i = m;
      }
    }
    return top[1];
  };
  const gx = goal % g.nx;
  const gz = Math.floor(goal / g.nx);
  const h = (c: number) => {
    const dx = Math.abs((c % g.nx) - gx);
    const dz = Math.abs(Math.floor(c / g.nx) - gz);
    return (Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz)) * CELL;
  };
  gScore[start] = 0;
  push(h(start), start);
  while (heap.length) {
    const c = pop();
    if (closed[c]) continue;
    if (c === goal) break;
    closed[c] = 1;
    const i = c % g.nx;
    const j = Math.floor(c / g.nx);
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ni = i + di;
        const nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= g.nx || nj >= g.nz) continue;
        const nc = nj * g.nx + ni;
        if (!g.ok[nc] || closed[nc]) continue;
        // no corner cutting
        if (di && dj && (!g.ok[j * g.nx + ni] || !g.ok[nj * g.nx + i])) continue;
        const step = (di && dj ? Math.SQRT2 : 1) * CELL;
        const t = (gScore[c] as number) + step;
        if (t < (gScore[nc] as number)) {
          gScore[nc] = t;
          came[nc] = c;
          push(t + h(nc), nc);
        }
      }
  }
  if (came[goal] === -1) return { points: [from, to], length: direct, grid: direct };
  const raw: RoomPoint[] = [to];
  for (let c = came[goal] as number; c !== start && c !== -1; c = came[c] as number)
    raw.push({ x: cx(g, c % g.nx), z: cz(g, Math.floor(c / g.nx)) });
  raw.push(from);
  raw.reverse();
  const grid = lengthOf(raw);
  const points: RoomPoint[] = [from];
  let k = 0;
  while (k < raw.length - 1) {
    let far = k + 1;
    for (let m = raw.length - 1; m > k + 1; m--)
      if (clearLine(g, raw[k] as RoomPoint, raw[m] as RoomPoint)) {
        far = m;
        break;
      }
    points.push(raw[far] as RoomPoint);
    k = far;
  }
  return { points, length: lengthOf(points), grid };
}

/**
 * The place when a run resumes after `done` finished stages (AC-14.4): the HV at the meet point of the last finished
 * stage, everything else as the interlude after it left it.
 */
export function placeAt(room: StoryRoom, script: StoryScript, done: number): RoomState {
  let s = room.start();
  for (let k = 1; k <= done && k <= script.stages.length; k++) {
    const meet = room.stageMeets[k - 1];
    if (k > 1 && meet) s = room.atMeet(s, meet);
    for (const m of script.stages[k - 1]?.moves ?? []) s = room.applyMove(s, m.move);
    const it = script.interludes[k - 1];
    if (it) for (const st of it.steps) if ('move' in st) s = room.applyMove(s, st.move);
  }
  return s;
}

/* ---------- declarative places (V26-61 topics 3 – 8) ---------- */

/** A scripted move of a place: who walks where, who is put where (e.g. while the place is dark), props added / removed. */
export interface MoveSpec {
  walks?: readonly { who: string; to: RoomSpot }[];
  set?: Readonly<Record<string, Placement>>;
  add?: readonly string[];
  remove?: readonly string[];
}

/** A `StoryRoom` from data: the start state, the meets and a table of moves (the HV stands at a meet unless it is a seat). */
export function simpleRoom(o: {
  box: RoomBox;
  inner?: RoomBox;
  areas?: StoryRoom['areas'];
  door: { x: number; half: number };
  speed?: number;
  blockers: readonly RoomBox[];
  characters: readonly string[];
  meets: Readonly<Record<string, RoomSpot>>;
  /** Meets where the HV sits (the spot of the seat). */
  seats?: Readonly<Record<string, RoomSpot>>;
  stageMeets: readonly string[];
  atAfter: readonly (string | null)[];
  start: () => RoomState;
  moves: Readonly<Record<string, MoveSpec>>;
}): StoryRoom {
  const inner = o.inner ?? {
    x0: o.box.x0 + 0.2,
    x1: o.box.x1 - 0.2,
    z0: o.box.z0 + 0.2,
    z1: o.box.z1 - 0.2,
  };
  return {
    box: o.box,
    inner,
    areas: o.areas,
    door: o.door,
    speed: o.speed ?? 2.6,
    blockers: o.blockers,
    characters: o.characters,
    meets: o.meets,
    stageMeets: o.stageMeets,
    atAfter: o.atAfter,
    start: o.start,
    moveWalks: (move) => [...(o.moves[move]?.walks ?? [])],
    applyMove(s, move) {
      const m = o.moves[move];
      if (!m) return s;
      const at: Record<string, Placement> = { ...s.at };
      for (const w of m.walks ?? []) at[w.who] = place(w.to);
      for (const [who, p] of Object.entries(m.set ?? {})) at[who] = p;
      const props = s.props.filter(
        (p) => !(m.remove ?? []).includes(p) && !(m.add ?? []).includes(p),
      );
      return { at, props: [...props, ...(m.add ?? [])] };
    },
    atMeet(s, meet) {
      const seat = o.seats?.[meet];
      if (seat) return { ...s, at: { ...s.at, you: place(seat, 'sit') } };
      const m = o.meets[meet];
      return m ? { ...s, at: { ...s.at, you: place(m) } } : s;
    },
  };
}
