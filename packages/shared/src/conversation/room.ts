/**
 * Module 022 V26-55 — the dining room of S31 (spec §7 "Phòng ăn", "Điểm gặp", "Nhân vật trong nhà hàng"): its plan,
 * the walkable floor, a small path finder (AC-16.3, AC-16.4) and where everyone and every dish is after each finished
 * stage (AC-14.3, AC-14.4). Units are the city's (`city.ts`): a standing chibi is `METRE` tall. x to the right, z towards
 * the camera (the front wall with the door); heading 0 = facing +z, `atan2(dx, dz)` like `positionAt`.
 */
import type { MeetId, StoryMove, StoryScript } from './story.js';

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

/** Outer walls; the floor is inside `ROOM_INNER`. */
/** 18 × 10 (owner 2026-11-27: wider than the first 14 × 10). */
export const ROOM: RoomBox = { x0: -9, x1: 9, z0: -5, z1: 5 };
export const ROOM_INNER: RoomBox = { x0: -8.8, x1: 8.8, z0: -4.8, z1: 4.8 };
/** The door in the front wall (z = ROOM.z1). */
export const ROOM_DOOR = { x: 3.3, half: 0.8 } as const;
/** Walking speed in the room: door → kitchen counter takes ~3 s (AC-16.4: 2 – 5 s). */
export const ROOM_WALK_SPEED = 2.6;
const CELL = 0.1;
/** The chibi's radius on the floor plus a small margin. */
const R = 0.25;

export const KITCHEN_COUNTER: RoomBox = { x0: -3.6, x1: 3.6, z0: -3.6, z1: -3.0 };
/** The open kitchen behind its counter (not walkable for the HV — §7 "Sàn đi được"). */
export const KITCHEN_ZONE: RoomBox = { x0: -9, x1: 9, z0: -5, z1: -3.0 };
export const CASHIER_COUNTER: RoomBox = { x0: 7.0, x1: 7.6, z0: 1.4, z1: 3.4 };
const CASHIER_ZONE: RoomBox = { x0: 7.0, x1: 9, z0: 1.0, z1: 3.8 };

export interface RoomTable extends RoomPoint {
  id: string;
  yours: boolean;
  /** Guests eating at it (left chair first). */
  guests: 0 | 1 | 2;
}
export const TABLE_HALF = 0.55;
export const CHAIR_HALF = 0.23;
/** Chairs stand left and right of a table (`x ∓ CHAIR_DX`), facing it. */
export const CHAIR_DX = 0.85;

/** Six tables in two rows; yours is the middle one of the front row (§7: ≥ 6 tables, ≥ 2 with guests). */
export const ROOM_TABLES: readonly RoomTable[] = [
  { id: 'a', x: -5.6, z: 1.4, yours: false, guests: 1 },
  { id: 'b', x: -1.0, z: 1.4, yours: true, guests: 0 },
  { id: 'c', x: 3.6, z: 1.4, yours: false, guests: 0 },
  { id: 'd', x: -5.6, z: -1.2, yours: false, guests: 2 },
  { id: 'e', x: -1.0, z: -1.2, yours: false, guests: 0 },
  { id: 'f', x: 3.6, z: -1.2, yours: false, guests: 1 },
];
const YOURS = ROOM_TABLES[1] as RoomTable;

const face = (from: RoomPoint, to: RoomPoint): number => Math.atan2(to.x - from.x, to.z - from.z);
const spot = (x: number, z: number, heading: number): RoomSpot => ({ x, z, heading });

export const SEATS = {
  you: spot(YOURS.x - CHAIR_DX, YOURS.z, Math.PI / 2),
  friend: spot(YOURS.x + CHAIR_DX, YOURS.z, -Math.PI / 2),
} as const;

const CHEF = spot(0, -4.2, 0);
const CASHIER = spot(8.2, 2.4, -Math.PI / 2);
const WAITER_DOOR: RoomPoint = { x: 2.2, z: 3.7 };
const DOOR_MEET: RoomPoint = { x: 3.3, z: 4.1 };

/** §7 "Điểm gặp": where the HV stands (or, at the table, gets up from) to talk; facing the stage's speaker. */
export const MEETS: Readonly<Record<MeetId, RoomSpot>> = {
  door: spot(DOOR_MEET.x, DOOR_MEET.z, face(DOOR_MEET, WAITER_DOOR)),
  table: spot(SEATS.you.x, YOURS.z + 0.95, Math.PI),
  kitchen: spot(0, -2.4, Math.PI),
  cashier: spot(6.3, 2.4, Math.PI / 2),
};

/** Where the companion stands next to the HV at each meet point (≤ 1.5 m — AC-15.4). */
export const FRIEND_NEAR: Readonly<Record<MeetId, RoomSpot>> = {
  door: spot(4.15, 3.75, Math.PI),
  table: spot(SEATS.friend.x, YOURS.z + 0.95, Math.PI),
  kitchen: spot(-0.95, -2.45, Math.PI),
  cashier: spot(6.0, 3.45, Math.PI / 2),
};

/** The waiter's places in the scripted moves. */
export const WAITER_SPOTS = {
  door: spot(WAITER_DOOR.x, WAITER_DOOR.z, face(WAITER_DOOR, DOOR_MEET)),
  /** In the aisle at your table, facing it. */
  table: spot(YOURS.x, YOURS.z + 1.05, Math.PI),
  /** At the kitchen counter, picking up the dishes. */
  pickup: spot(1.8, -2.45, Math.PI),
  /** Waiting near the kitchen counter (§7 "đứng chờ gần quầy bếp"). */
  wait: spot(3.95, -2.4, -Math.PI / 2),
} as const;

/* ---------- walkable floor and path finding ---------- */

export interface RoomDisc extends RoomPoint {
  r: number;
}

export interface RoomGrid {
  nx: number;
  nz: number;
  /** 1 = the chibi can stand here. */
  ok: Uint8Array;
}

const chairBoxes = (t: RoomTable): RoomBox[] =>
  [-1, 1].map((s) => ({
    x0: t.x + s * CHAIR_DX - CHAIR_HALF,
    x1: t.x + s * CHAIR_DX + CHAIR_HALF,
    z0: t.z - CHAIR_HALF,
    z1: t.z + CHAIR_HALF,
  }));

/** Every piece of furniture the HV cannot walk through (§7 "Sàn đi được"). */
export const ROOM_BLOCKERS: readonly RoomBox[] = [
  KITCHEN_ZONE,
  CASHIER_ZONE,
  ...ROOM_TABLES.flatMap((t) => [
    { x0: t.x - TABLE_HALF, x1: t.x + TABLE_HALF, z0: t.z - TABLE_HALF, z1: t.z + TABLE_HALF },
    ...chairBoxes(t),
  ]),
];

const cx = (i: number) => ROOM_INNER.x0 + (i + 0.5) * CELL;
const cz = (j: number) => ROOM_INNER.z0 + (j + 0.5) * CELL;

/** The walkable floor, with `extra` discs (other characters) as obstacles too (AC-16.4). */
export function buildRoomGrid(extra: readonly RoomDisc[] = []): RoomGrid {
  const nx = Math.round((ROOM_INNER.x1 - ROOM_INNER.x0) / CELL);
  const nz = Math.round((ROOM_INNER.z1 - ROOM_INNER.z0) / CELL);
  const ok = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const x = cx(i);
      const z = cz(j);
      if (
        x < ROOM_INNER.x0 + R ||
        x > ROOM_INNER.x1 - R ||
        z < ROOM_INNER.z0 + R ||
        z > ROOM_INNER.z1 - R
      )
        continue;
      if (ROOM_BLOCKERS.some((b) => x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R))
        continue;
      if (extra.some((d) => Math.hypot(x - d.x, z - d.z) < d.r + R)) continue;
      ok[j * nx + i] = 1;
    }
  return { nx, nz, ok };
}

const cellOf = (g: RoomGrid, x: number, z: number): number => {
  const i = Math.floor((x - ROOM_INNER.x0) / CELL);
  const j = Math.floor((z - ROOM_INNER.z0) / CELL);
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
    const d = (cx(c % g.nx) - p.x) ** 2 + (cz(Math.floor(c / g.nx)) - p.z) ** 2;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best < 0 ? { x: p.x, z: p.z } : { x: cx(best % g.nx), z: cz(Math.floor(best / g.nx)) };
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
    raw.push({ x: cx(c % g.nx), z: cz(Math.floor(c / g.nx)) });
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

/* ---------- who is where (AC-14.3, AC-14.4, §7 "Đoạn nối") ---------- */

export const ROOM_CHARACTERS = [
  'you',
  'friend',
  'waiter',
  'chef',
  'cashier',
  'guest1',
  'guest2',
  'guest3',
  'guest4',
] as const;
export type RoomCharacter = (typeof ROOM_CHARACTERS)[number];
export type RoomPose = 'stand' | 'sit' | 'cook';
export interface Placement extends RoomSpot {
  pose: RoomPose;
}
export type Dish =
  'beefNoodles' | 'dumplings' | 'juice' | 'tomatoNoodles' | 'rice' | 'chopsticks' | 'emptyBowls';

export interface RoomState {
  at: Record<RoomCharacter, Placement>;
  /** What stands on your table. */
  dishes: readonly Dish[];
  /** The waiter holds the box of dumplings. */
  box: boolean;
}

const place = (s: RoomSpot, pose: RoomPose = 'stand'): Placement => ({ ...s, pose });
const guestSeat = (t: RoomTable, side: -1 | 1): Placement =>
  place(spot(t.x + side * CHAIR_DX, t.z, side < 0 ? Math.PI / 2 : -Math.PI / 2), 'sit');
const tableOf = (id: string) => ROOM_TABLES.find((t) => t.id === id) as RoomTable;

/** The start of every run: you and your friend just inside the door, the staff at their places (AC-14.3). */
export function roomStart(): RoomState {
  return {
    at: {
      you: place(MEETS.door),
      friend: place(FRIEND_NEAR.door),
      waiter: place(WAITER_SPOTS.door),
      chef: place(CHEF, 'cook'),
      cashier: place(CASHIER),
      guest1: guestSeat(tableOf('a'), -1),
      guest2: guestSeat(tableOf('d'), -1),
      guest3: guestSeat(tableOf('d'), 1),
      guest4: guestSeat(tableOf('f'), -1),
    },
    dishes: [],
    box: false,
  };
}

/** Where the walking characters of a scripted move go (the scene walks them; AC-16.6). */
export function moveWalks(move: StoryMove): { who: RoomCharacter; to: RoomSpot }[] {
  switch (move) {
    case 'leadToTable':
      return [
        { who: 'waiter', to: WAITER_SPOTS.table },
        { who: 'you', to: MEETS.table },
        { who: 'friend', to: FRIEND_NEAR.table },
      ];
    case 'waiterToTable':
    case 'serveFirst':
    case 'serveSwap':
      return [{ who: 'waiter', to: WAITER_SPOTS.table }];
    case 'waiterToKitchen':
      return [{ who: 'waiter', to: WAITER_SPOTS.pickup }];
    case 'waiterWait':
      return [{ who: 'waiter', to: WAITER_SPOTS.wait }];
    case 'waiterToDoor':
      return [{ who: 'waiter', to: WAITER_SPOTS.door }];
    default:
      return [];
  }
}

/** The room after a scripted move (§7 "Đoạn nối"; stage moves). */
export function applyMove(s: RoomState, move: StoryMove): RoomState {
  const at = { ...s.at };
  for (const w of moveWalks(move)) at[w.who] = place(w.to);
  let dishes = s.dishes;
  let box = s.box;
  switch (move) {
    case 'leadToTable':
      at.you = place(SEATS.you, 'sit');
      at.friend = place(SEATS.friend, 'sit');
      break;
    case 'serveFirst':
      dishes = ['beefNoodles', 'dumplings', 'juice'];
      break;
    case 'takeBeefNoodles':
      dishes = dishes.filter((d) => d !== 'beefNoodles');
      break;
    case 'serveSwap':
      dishes = [...dishes, 'tomatoNoodles', 'rice', 'chopsticks'];
      break;
    case 'finishMeal':
      dishes = ['emptyBowls', ...(dishes.includes('dumplings') ? (['dumplings'] as const) : [])];
      break;
    case 'packBox':
      dishes = dishes.filter((d) => d !== 'dumplings');
      box = true;
      break;
    default:
      break;
  }
  return { at, dishes, box };
}

/** The HV (and the companion) at a meet point: seated at the table, else standing facing the speaker. */
export function atMeet(s: RoomState, meet: MeetId): RoomState {
  if (meet === 'table')
    return {
      ...s,
      at: { ...s.at, you: place(SEATS.you, 'sit'), friend: place(SEATS.friend, 'sit') },
    };
  return { ...s, at: { ...s.at, you: place(MEETS[meet]), friend: place(FRIEND_NEAR[meet]) } };
}

const STAGE_MEETS: readonly MeetId[] = ['door', 'table', 'kitchen', 'cashier', 'door'];

/**
 * The room when a run resumes after `done` finished stages (AC-14.4): the HV at the meet point of the last finished
 * stage, everything else as the interlude after it left it.
 */
export function sceneAt(script: StoryScript, done: number): RoomState {
  let s = roomStart();
  for (let k = 1; k <= done && k <= script.stages.length; k++) {
    const meet = STAGE_MEETS[k - 1] as MeetId;
    if (k > 1) s = atMeet(s, meet);
    for (const m of script.stages[k - 1]?.moves ?? []) s = applyMove(s, m.move);
    const it = script.interludes[k - 1];
    if (it) for (const st of it.steps) if ('move' in st) s = applyMove(s, st.move);
  }
  return s;
}
