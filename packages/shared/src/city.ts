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

/**
 * The §7 buildings of S26, in §7 order (019 AC-4.2), then 021's lucky number shop (#7, AC-2.1), 022's 7 topic buildings
 * of Phố giao tiếp (#8 – #14, AC-2.1) and, since V26-57, the two places of topic 8 in the outskirts: #15 "Sân bay"
 * (`airport`) and #16 "Ga tàu" (`station`); 024 adds #17 "Chùa" (`temple`) in the outskirts.
 */
export const CITY_ITEM_IDS = [
  'runner',
  'quiz',
  'store',
  'soon1',
  'soon2',
  'soon3',
  'lucky',
  'conv1',
  'conv2',
  'conv3',
  'conv4',
  'conv5',
  'conv6',
  'conv7',
  'airport',
  'station',
  'temple',
] as const;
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

/** The drawn town (outer sidewalk edges) and its core (the streets with lamps, planters and zebra crossings). */
export const TOWN: Rect = { x0: -41.9, x1: 41.9, z0: -43.9, z1: 41.9 };
export const CORE: Rect = { x0: -21.9, x1: 21.9, z0: -23.9, z1: 21.9 };
/**
 * V26-48: a meadow with scattered trees around the town (≥ 6 map metres wide) up to the forest edge — `MAP`, the only outer
 * limit of a walk (AC-12.4) and of the ground point at the view centre (AC-5.1) — and a dense forest belt beyond it
 * (≥ 4 map metres deep, not walkable).
 */
export const MEADOW = 10.5;
/** The meadow around the town up to the old forest edge (V26-48) — the map before V26-57. */
export const MEADOW_RECT: Rect = {
  x0: TOWN.x0 - MEADOW,
  x1: TOWN.x1 + MEADOW,
  z0: TOWN.z0 - MEADOW,
  z1: TOWN.z1 + MEADOW,
};
/**
 * 022 V26-57 (§7 "Ngoại ô"): the old south forest edge stays as the barrier forest (≥ 4 m deep, the map's whole width),
 * crossed only by the road "Đường ra ngoại ô" at x = OUT_ROAD_X; the outskirts lie beyond it, and the outer forest belt
 * now surrounds the whole extended map (`MAP`).
 */
export const BARRIER_DEPTH = 6.7;
export const BARRIER: Rect = {
  x0: MEADOW_RECT.x0,
  x1: MEADOW_RECT.x1,
  z0: MEADOW_RECT.z1,
  z1: MEADOW_RECT.z1 + BARRIER_DEPTH,
};
export const OUT_ROAD_X = 0;
export const OUTSKIRTS: Rect = {
  x0: MEADOW_RECT.x0,
  x1: MEADOW_RECT.x1,
  z0: BARRIER.z1,
  z1: BARRIER.z1 + 29.5,
};
/**
 * 024 V26-67 (AC-2.1, AC-2.2, AC-2.7): the west outskirts "Ngoại ô phía tây" beyond a forest strip west of the meadow — the
 * strip runs the map's whole height (the two outskirts never meet) and only "Đường lên chùa" crosses it. The zone is a
 * grass band around the road's line; the rest of the land west of the strip is forest (`WEST_WOODS`).
 */
export const WEST_BARRIER: Rect = {
  x0: MEADOW_RECT.x0 - BARRIER_DEPTH,
  x1: MEADOW_RECT.x0,
  z0: MEADOW_RECT.z0,
  z1: OUTSKIRTS.z1,
};
export const WEST_OUTSKIRTS: Rect = {
  x0: WEST_BARRIER.x0 - 37,
  x1: WEST_BARRIER.x0,
  z0: -29,
  z1: 29,
};
export const MAP: Rect = { x0: WEST_OUTSKIRTS.x0, x1: MEADOW_RECT.x1, z0: MEADOW_RECT.z0, z1: OUTSKIRTS.z1 };
/** The forest west of the strip, north and south of the west outskirts (not walkable, drawn like the strip). */
export const WEST_WOODS: readonly Rect[] = [
  { x0: MAP.x0, x1: WEST_BARRIER.x0, z0: MAP.z0, z1: WEST_OUTSKIRTS.z0 },
  { x0: MAP.x0, x1: WEST_BARRIER.x0, z0: WEST_OUTSKIRTS.z1, z1: MAP.z1 },
];
export const FOREST_DEPTH = 7.5;
/** Half size of the square the walk grid covers (it contains `MAP`). */
export const WALK_EDGE = Math.max(-MAP.x0, MAP.x1, -MAP.z0, MAP.z1);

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

/**
 * Fixed places of the §7 buildings (AC-4.2, V26-47): the five games in the lot, the shop west of it. 021 AC-2.1: the lucky
 * number shop stands right beside it in the same 6.2 m block (the store narrowed from 4 to 3.2 m and moved 1.35 m west
 * to make room), between the store and the lot's street.
 */
/** 022: the street of Phố giao tiếp (z = 20, its north side) and its signboard — an arch over street x = 0 where the walk
 * from the park's south entrance meets it, the street's head nearest the park (posts on both sidewalks, walkable under). */
export const TALK_STREET = 20;
export const TALK_SIGN = { x: 0, z: 16.6, half: 1.45 } as const;

/* ---------- 022 V26-57: the outskirts — forecourt road, railway, airside ---------- */

/** The E–W forecourt road (centre line z = OUT_ROAD_Z) from the car park west of the tracks to the terminal's forecourt. */
export const OUT_ROAD_Z = BARRIER.z1 + 4.2;
export const OUT_ROAD: Rect = {
  x0: -35.5,
  x1: 21.2,
  z0: OUT_ROAD_Z - STREET_HALF,
  z1: OUT_ROAD_Z + STREET_HALF,
};
/** The paved end of the road beyond the level crossing (walkable). */
export const CAR_PARK: Rect = { x0: -35.5, x1: -30.3, z0: OUT_ROAD.z0, z1: OUT_ROAD.z1 };
/** Two N–S tracks on sleepers, running into the barrier forest and the outer belt (§7 #16); the rails' centre lines. */
export const TRACK_XS = [-27.6, -25.4] as const;
export const TRACKS: Rect = { x0: -28.4, x1: -24.6, z0: BARRIER.z0 + 2, z1: OUTSKIRTS.z1 + 3 };
/** The level crossing: the only place the road (and a walk) crosses the tracks. */
export const CROSSING: Rect = {
  x0: TRACKS.x0 - 1.2,
  x1: TRACKS.x1 + 1.2,
  z0: OUT_ROAD.z0,
  z1: OUT_ROAD.z1,
};
/** The canopied platform east of the tracks (≥ 10 m), the parked train on the east track, the two signals. */
export const PLATFORM: Rect = {
  x0: -24.5,
  x1: -22.7,
  z0: OUT_ROAD.z1 + 0.6,
  z1: OUT_ROAD.z1 + 17.8,
};
export const TRAIN = { x: TRACK_XS[1], z: OUT_ROAD.z1 + 8.5, length: 12 } as const;
export const SIGNALS = [
  { x: TRACKS.x0 - 0.8, z: OUT_ROAD.z0 - 1.2 },
  { x: TRACKS.x1 + 0.7, z: OUTSKIRTS.z1 - 2.0 },
] as const;
/** Posts of the (always open) barriers at the crossing. */
export const CROSSING_POSTS = [
  { x: TRACKS.x0 - 1.0, z: OUT_ROAD.z0 + 0.35 },
  { x: TRACKS.x1 + 1.0, z: OUT_ROAD.z1 - 0.35 },
] as const;
/** The airside behind a low fence: apron with the parked plane, taxiway, E–W runway (≥ 24 × 3 m); the control tower. */
export const AIRSIDE: Rect = { x0: 2.6, x1: 47.6, z0: OUT_ROAD.z1 + 0.8, z1: OUTSKIRTS.z1 - 2.0 };
export const APRON: Rect = { x0: 14, x1: 44, z0: AIRSIDE.z0 + 0.6, z1: AIRSIDE.z0 + 8.6 };
export const TAXIWAY: Rect = { x0: 28.4, x1: 31.6, z0: APRON.z1, z1: APRON.z1 + 5 };
export const RUNWAY: Rect = { x0: 4.2, x1: 46.2, z0: TAXIWAY.z1, z1: TAXIWAY.z1 + 5 };
export const TOWER = { x: 23.6, z: 60.3, r: 1.0 } as const;
/**
 * The passenger planes: ≥ 6 m long, three of them parked on the apron, standing still (AC-23.8 — owner decision
 * 2026-11-18: parked planes only, no taxiing); their stands are a wingspan apart.
 */
export const PLANE_LENGTH = 10;
export const PLANE_PARKS: readonly { x: number; z: number }[] = [19, 29, 39].map((x) => ({
  x,
  z: APRON.z0 + 4.4,
}));

/** True on the outskirts roads: the N–S "Đường ra ngoại ô" from the town's edge and the E–W forecourt road. */
export function onOutRoad(x: number, z: number): boolean {
  if (x >= OUT_ROAD.x0 && x <= OUT_ROAD.x1 && z >= OUT_ROAD.z0 && z <= OUT_ROAD.z1) return true;
  return Math.abs(x - OUT_ROAD_X) <= STREET_HALF && z >= TOWN.z1 - 0.1 && z <= OUT_ROAD.z1;
}

/**
 * 024 V26-67 (AC-2.1, AC-2.2): the temple compound alone in the west outskirts, its gate facing east onto "Đường lên chùa" —
 * a paved path continuing the town's middle east–west street (z = 0) from the town's west edge across the meadow and the
 * forest strip to the door point in front of the gate's middle bay.
 */
/** The compound in map units: 24 × 16 map metres (a map metre = 1.656 units, `METRE`). */
export const TEMPLE_WIDTH = 24 * 2.3 * 0.72;
export const TEMPLE_DEPTH = 16 * 2.3 * 0.72;
export const TEMPLE_DOOR = { x: WEST_BARRIER.x0 - 5.1, z: 0 } as const;
export const TEMPLE_PATH: Rect = {
  x0: TEMPLE_DOOR.x - 0.5,
  x1: TOWN.x0 + 0.3,
  z0: TEMPLE_DOOR.z - 1.2,
  z1: TEMPLE_DOOR.z + 1.2,
};
/** True on "Đường lên chùa" (024 AC-2.2). */
export function onTemplePath(x: number, z: number): boolean {
  return x >= TEMPLE_PATH.x0 && x <= TEMPLE_PATH.x1 && z >= TEMPLE_PATH.z0 && z <= TEMPLE_PATH.z1;
}

export const ITEM_PLANS: Record<CityItemId, ItemPlan> = {
  runner: back(10, 5, 9.15),
  quiz: front(4, -10, 4, 2.6),
  store: front(-6.35, -10, 3.2),
  soon1: back(4.2, 3.6),
  soon2: back(15.8, 3.8),
  soon3: front(16, -10, 4, 2.6),
  lucky: front(-3.25, -10, 2.5),
  // 022 Phố giao tiếp: the north side of street z = 20 (one block south of the park), west → east; V26-57: each plan sized
  // for its place (REQ-22) — the parts in front of the building (terrace, stalls, taxi, ambulance, ATM, mailbox) stay
  // inside the plan rect, which is the blocker and the pickable footprint
  conv1: front(-16.5, TALK_STREET, 3.2, 4.2),
  conv2: front(-12.9, TALK_STREET, 2.6, 3.0),
  conv3: front(-6.2, TALK_STREET, 3.6, 4.2),
  conv4: front(-3.2, TALK_STREET, 2.0, 3.2),
  conv5: front(3.6, TALK_STREET, 3.0, 4.2),
  conv6: front(6.65, TALK_STREET, 2.8, 3.6),
  conv7: front(15, TALK_STREET, 5.6, 4.0),
  // V26-57 (REQ-23): the terminal and the station hug the barrier forest, fronts facing +z onto the forecourt road's
  // north sidewalk, doors ≥ 12 m apart either side of "Đường ra ngoại ô"
  airport: { x: 12.2, z: BARRIER.z1 + 1.3, w: 16, d: 2.0, door: { x: 9.95, z: OUT_ROAD.z0 + 0.5 } },
  station: {
    x: -12.2,
    z: BARRIER.z1 + 1.3,
    w: 16,
    d: 2.0,
    door: { x: -9.95, z: OUT_ROAD.z0 + 0.5 },
  },
  // 024 V26-67 AC-2.1: a compound 24 map metres wide (along z) and 16 deep (along x), the gate in the middle of its east side
  temple: {
    x: TEMPLE_DOOR.x - 0.6 - TEMPLE_DEPTH / 2,
    z: TEMPLE_DOOR.z,
    w: TEMPLE_DEPTH,
    d: TEMPLE_WIDTH,
    door: { ...TEMPLE_DOOR },
  },
};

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
  /** Height of the ground it stands on (the sidewalk by default). */
  y?: number;
}

const within = (r: Rect, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;

/** Lamps, benches and tree planters of the walkable core: on the kerb edge of the sidewalks and around the plaza. */
export const FURNITURE: readonly Furniture[] = (() => {
  const out: Furniture[] = [];
  const edge = ROAD_HALF + 0.17;
  const keep = [
    ...Object.values(ITEM_PLANS).map((p) => p.door),
    { x: LOT_GATE.x, z: LOT_GATE.z + 0.5 },
    { x: TALK_SIGN.x - TALK_SIGN.half, z: TALK_SIGN.z },
    { x: TALK_SIGN.x + TALK_SIGN.half, z: TALK_SIGN.z },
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
    if (!within(CORE, mx, mz)) continue;
    for (let along = s.from + 2.5; along <= s.to - 2.5 + 1e-6; along += 5) {
      if (crossings(s).some((c) => Math.abs(c - along) < 2.6)) continue;
      const side = n % 2 ? 1 : -1;
      const kind: Furniture['kind'] = n % 3 === 1 ? 'planter' : 'lamp';
      n += 1;
      const [x, z] = s.axis === 'x' ? [s.at + side * edge, along] : [along, s.at + side * edge];
      if (within(CORE, x, z) && clear(x, z)) out.push({ kind, x, z, ry: 0 });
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

/* ---------- the town's decoration (V26-48: shared, so the device and the server walk around the same things) ---------- */

/** House styles of the blocks (V26-47) and their widths along the street (map units). */
export const HOUSE_STYLES = [
  'gable',
  'cottage',
  'narrow',
  'flat',
  'tower',
  'brick',
  'timber',
  'villa',
  'mansard',
] as const;
export type HouseStyle = (typeof HOUSE_STYLES)[number];
export const STYLE_WIDTH: Record<HouseStyle, [number, number]> = {
  gable: [2.4, 3.0],
  cottage: [2.3, 2.8],
  narrow: [1.8, 2.1],
  flat: [2.6, 3.2],
  tower: [2.8, 3.2],
  brick: [2.5, 3.0],
  timber: [2.3, 2.8],
  villa: [3.0, 3.4],
  mansard: [2.6, 3.1],
};

export interface HousePlan {
  /** Footprint centre, width (x) and depth (z). */
  x: number;
  z: number;
  w: number;
  d: number;
  style: HouseStyle;
  /** Front row: the +z face is the street front with a door (and steps, a villa's portico). */
  front: boolean;
  /** Indices into the web's wall (7) and roof (6) colours. */
  wall: number;
  roof: number;
}

export interface TreePlan {
  x: number;
  z: number;
  kind: 'tree' | 'pine' | 'cherry';
  /** Scale (1 = a 2.3 unit tall round tree). */
  s: number;
}

export interface Disc {
  x: number;
  z: number;
  r: number;
}

/** An axis-aligned box on the ground: centre and size. */
export interface Box {
  x: number;
  z: number;
  w: number;
  d: number;
}

export interface Segment {
  ax: number;
  az: number;
  bx: number;
  bz: number;
}

export interface TownBlock {
  r: Rect;
  kind: 'houses' | 'park' | 'lot';
}

/** The blocks between the streets; the park and the lot are one block each (V26-47). */
export const TOWN_BLOCKS: readonly TownBlock[] = (() => {
  const out: TownBlock[] = [];
  for (let i = 0; i < X_STREETS.length - 1; i++)
    for (let j = 0; j < Z_STREETS.length - 1; j++) {
      const x0 = X_STREETS[i] ?? 0;
      const x1 = X_STREETS[i + 1] ?? 0;
      const z0 = Z_STREETS[j] ?? 0;
      const z1 = Z_STREETS[j + 1] ?? 0;
      const mx = (x0 + x1) / 2;
      const mz = (z0 + z1) / 2;
      if (within(PARK_BLOCK, mx, mz) || within(LOT_BLOCK, mx, mz)) continue;
      out.push({ r: { x0, x1, z0, z1 }, kind: 'houses' });
    }
  out.push({ r: PARK_BLOCK, kind: 'park' }, { r: LOT_BLOCK, kind: 'lot' });
  return out;
})();

/** The middle of the wooden bridge (the ring path crosses the pond there) and its deck between the rails. */
export const BRIDGE_ANGLE = Math.PI / 4;
export const BRIDGE_MID = {
  x: Math.cos(BRIDGE_ANGLE) * PARK_PATHS.ring,
  z: Math.sin(BRIDGE_ANGLE) * PARK_PATHS.ring,
} as const;
export const BRIDGE_HALF_LENGTH = 2.0;
export const BRIDGE_DECK_HALF = 0.44;

export interface TownDecor {
  houses: HousePlan[];
  /** Outer blocks laid out as gardens (lawn, hedges, a flower bed, trees, a bench). */
  gardens: Rect[];
  /** Every tree that stands on walkable ground: park, back yards, gardens, the meadow (the forest belt is separate). */
  trees: TreePlan[];
  /** Flower beds (park and gardens). */
  beds: Disc[];
  /** Hedges: the park's border runs with their openings, garden hedges. */
  hedges: Box[];
  /** Lit stone pillars at the park's entrances. */
  pillars: { x: number; z: number }[];
  /** Benches and lamps of the park and the gardens, the lot's planters (besides `FURNITURE` of the streets). */
  furniture: Furniture[];
  /** The lot's low picket fence (with the gate's opening) and the gate's two pillars. */
  fences: Segment[];
  gatePillars: { x: number; z: number }[];
  /** Thin posts (the balloon post of the courtyard). */
  posts: Disc[];
}

/** True when (x, z) is on a street, a park path or the lot's paving — decoration keeps off these. */
export function onPavedPath(x: number, z: number): boolean {
  return onStreet(x, z) || onParkPath(x, z) || onLotPaving(x, z);
}

export const TOWN_DECOR: TownDecor = (() => {
  const out: TownDecor = {
    houses: [],
    gardens: [],
    trees: [],
    beds: [],
    hedges: [],
    pillars: [],
    furniture: [],
    fences: [],
    gatePillars: [],
    posts: [],
  };

  /* the park (V26-47): hedge border with its openings, pillars, flower beds, trees, benches, lamps along the ring */
  const IN = PARK_IN;
  const e = IN - 0.25;
  const gap = 1.35;
  const run = (axis: 'x' | 'z', at: number, from: number, to: number) => {
    if (to - from < 0.3) return;
    const mid = (from + to) / 2;
    out.hedges.push(
      axis === 'x'
        ? { x: mid, z: at, w: to - from, d: 0.34 }
        : { x: at, z: mid, w: 0.34, d: to - from },
    );
  };
  run('x', -e, -IN + 0.1, -gap);
  run('x', -e, gap, IN - 1.9); // north, east part up to the corner opening facing the lot
  run('x', e, -IN + 0.1, -gap);
  run('x', e, gap, IN - 0.1);
  run('z', -e, -IN + 0.1, -gap);
  run('z', -e, gap, IN - 0.1);
  run('z', e, -IN + 1.9, -gap); // east, south of the corner opening
  run('z', e, gap, IN - 0.1);
  out.pillars.push(
    { x: -gap, z: -e },
    { x: gap, z: -e },
    { x: -gap, z: e },
    { x: gap, z: e },
    { x: -e, z: -gap },
    { x: -e, z: gap },
    { x: e, z: -gap },
    { x: e, z: gap },
    { x: IN - 1.9, z: -e },
    { x: e, z: -IN + 1.9 },
  );
  const parkBeds: Disc[] = [
    { x: -4.4, z: 4.4, r: 0.85 },
    { x: -6.9, z: 2.5, r: 0.5 },
    { x: -2.6, z: 6.9, r: 0.5 },
    { x: -5.4, z: 6.6, r: 0.45 },
    { x: -6.7, z: 5.3, r: 0.45 },
    { x: 2.6, z: -6.6, r: 0.55 },
    { x: -2.9, z: -2.9, r: 0.45 },
    { x: -6.6, z: -2.4, r: 0.5 },
  ];
  out.beds.push(...parkBeds);
  const prng = seeded(4511);
  const spots: TreePlan[] = [];
  for (let t = -IN + 1.1; t <= IN - 1.1; t += 1.75)
    for (const [x, z] of [
      [t, -IN + 1.0],
      [t, IN - 1.0],
      [-IN + 1.0, t],
      [IN - 1.0, t],
    ] as const)
      spots.push({ x, z, kind: spots.length % 3 === 1 ? 'pine' : 'tree', s: 0.9 + prng() * 0.3 });
  spots.push(
    { x: 7.0, z: 2.6, kind: 'cherry', s: 1.05 },
    { x: 2.7, z: 7.1, kind: 'cherry', s: 1.0 },
    { x: 6.9, z: 6.9, kind: 'cherry', s: 1.1 },
    { x: -7.1, z: -3.5, kind: 'cherry', s: 1.0 },
    { x: -3.4, z: -7.1, kind: 'cherry', s: 1.05 },
    { x: -3.0, z: 3.0, kind: 'cherry', s: 0.9 },
    { x: 4.8, z: -2.4, kind: 'tree', s: 1.1 },
    { x: 2.4, z: -4.8, kind: 'pine', s: 1.0 },
    { x: 6.4, z: -4.3, kind: 'tree', s: 1.0 },
  );
  const free = (x: number, z: number) =>
    !onPavedPath(x, z) &&
    Math.hypot(x - POND.x, z - POND.z) > POND.r + 0.5 &&
    Math.hypot(x - GAZEBO.x, z - GAZEBO.z) > GAZEBO.r + 0.5 &&
    parkBeds.every((b) => Math.hypot(x - b.x, z - b.z) > b.r + 0.45) &&
    Math.abs(x) < IN - 0.6 &&
    Math.abs(z) < IN - 0.6 &&
    // keep the openings and the paths' margins clear
    Math.min(Math.abs(x), Math.abs(z)) > PARK_PATHS.promenade + 0.55;
  out.trees.push(...spots.filter((t) => free(t.x, t.z)));
  for (const [x, z, ry] of [
    [-1.6, -5.4, Math.PI / 2],
    [1.6, 5.6, -Math.PI / 2],
    [5.4, 1.6, Math.PI],
    [-5.6, -1.6, 0],
    [-1.6, 6.8, Math.PI / 2],
    [6.8, -1.6, 0],
  ] as const)
    out.furniture.push({ kind: 'bench', x, z, ry, y: 0.075 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const r = PARK_PATHS.ring + PARK_PATHS.ringHalf + 0.25;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 0.3) continue;
    out.furniture.push({ kind: 'lamp', x, z, ry: 0, y: 0.075 });
  }

  /* the Khu trò chơi lot (V26-47): fence with the gate's opening, the gate's pillars, the balloon post, planters */
  const fz = LOT.z1 - 0.12;
  const quiz = ITEM_PLANS.quiz;
  const soon3 = ITEM_PLANS.soon3;
  const fence = (ax: number, az: number, bx: number, bz: number) =>
    out.fences.push({ ax, az, bx, bz });
  fence(quiz.x + quiz.w / 2 + 0.1, fz, LOT_GATE.x - LOT_GATE.half - 0.3, fz);
  fence(LOT_GATE.x + LOT_GATE.half + 0.3, fz, soon3.x - soon3.w / 2 - 0.1, fz);
  fence(LOT.x0 + 0.08, LOT_PASSAGE.z0 - 0.05, LOT.x0 + 0.08, LOT_PASSAGE.z1 + 0.25);
  fence(LOT.x1 - 0.08, LOT_PASSAGE.z0 - 0.05, LOT.x1 - 0.08, LOT_PASSAGE.z1 + 0.25);
  const backs = [ITEM_PLANS.soon1, ITEM_PLANS.runner, ITEM_PLANS.soon2];
  for (let i = 0; i < backs.length - 1; i++) {
    const a = backs[i];
    const c = backs[i + 1];
    if (a && c) fence(a.x + a.w / 2 + 0.1, LOT.z0 + 0.1, c.x - c.w / 2 - 0.1, LOT.z0 + 0.1);
  }
  for (const s of [-1, 1])
    out.gatePillars.push({ x: LOT_GATE.x + s * (LOT_GATE.half + 0.12), z: fz });
  out.posts.push({ x: LOT_COURT.x0 + 0.55, z: LOT_COURT.z1 - 0.9, r: 0.06 });
  for (const x of [LOT_COURT.x0 + 0.3, LOT_COURT.x1 - 0.3])
    out.furniture.push({ kind: 'planter', x, z: LOT_COURT.z0 + 0.4, ry: 0, y: 0.075 });

  /* the house blocks: two rows of houses cycling the styles (neighbours never equal), a few outer blocks are gardens */
  const rng = seeded(4513);
  const plans = Object.values(ITEM_PLANS);
  let last: HouseStyle | null = null;
  let order = 0;
  for (const { r, kind } of TOWN_BLOCKS) {
    if (kind !== 'houses') continue;
    const x0 = r.x0 + STREET_HALF;
    const x1 = r.x1 - STREET_HALF;
    const z0 = r.z0 + STREET_HALF;
    const z1 = r.z1 - STREET_HALF;
    const bx = (x0 + x1) / 2;
    const bz = (z0 + z1) / 2;
    const core = within(CORE, bx, bz);
    if (!core && rng() < 0.12) {
      out.gardens.push({ x0, x1, z0, z1 });
      out.hedges.push(
        { x: bx, z: z0 + 0.2, w: x1 - x0 - 0.4, d: 0.3 },
        { x: x0 + 0.2, z: bz, w: 0.3, d: z1 - z0 - 0.4 },
        { x: x1 - 0.2, z: bz + 0.5, w: 0.3, d: z1 - z0 - 1.4 },
      );
      out.beds.push({ x: bx, z: bz, r: 0.8 });
      for (let i = 0; i < 4; i++)
        out.trees.push({
          x: bx + (i % 2 ? 1.9 : -1.9),
          z: bz + (i < 2 ? -1.9 : 1.9),
          kind: i === 1 ? 'pine' : 'tree',
          s: i === 1 ? 1.1 : 1 + rng() * 0.3,
        });
      out.furniture.push({ kind: 'bench', x: bx, z: bz + 1.5, ry: 0, y: 0.075 });
      continue;
    }
    // two rows: front (street to the south, facing +z) and back (street to the north)
    for (const row of ['front', 'back'] as const) {
      const d = row === 'front' ? 2.5 + rng() * 0.3 : 2.3 + rng() * 0.3;
      const zc = row === 'front' ? z1 - d / 2 : z0 + d / 2;
      let x = x0;
      while (x < x1 - 1.7) {
        let style = HOUSE_STYLES[(order + Math.floor(rng() * 3)) % HOUSE_STYLES.length] ?? 'gable';
        if (style === last)
          style = HOUSE_STYLES[(HOUSE_STYLES.indexOf(style) + 1) % HOUSE_STYLES.length] ?? 'gable';
        order += 1;
        const [wMin, wMax] = STYLE_WIDTH[style];
        let w = wMin + rng() * (wMax - wMin);
        if (x1 - x - w < 1.7) w = x1 - x; // the last house fills the row
        if (w > 3.6) w = 3.6;
        const xc = x + w / 2;
        const hit = plans.find(
          (p) =>
            Math.abs(p.x - xc) < (p.w + w) / 2 + 0.1 && Math.abs(p.z - zc) < (p.d + d) / 2 + 0.1,
        );
        if (hit) {
          // a building of §7 stands here: carry on right after it
          x = hit.x + hit.w / 2 + 0.15;
          continue;
        }
        x += w + 0.12;
        last = style;
        out.houses.push({
          x: xc,
          z: zc,
          w,
          d,
          style,
          front: row === 'front',
          wall: Math.floor(rng() * 7),
          roof: Math.floor(rng() * 6),
        });
      }
      if (row === 'back' && rng() < 0.7)
        out.trees.push({ x: bx + (rng() - 0.5) * 3, z: bz + 0.3, kind: 'tree', s: 0.6 });
      last = null;
    }
  }

  /* the meadow around the town: scattered round trees and conifers (V26-48) */
  const mrng = seeded(77);
  let placed = 0;
  for (let k = 0; k < 2000 && placed < 90; k++) {
    const x = MEADOW_RECT.x0 + 1 + mrng() * (MEADOW_RECT.x1 - MEADOW_RECT.x0 - 2);
    const z = MEADOW_RECT.z0 + 1 + mrng() * (MEADOW_RECT.z1 - MEADOW_RECT.z0 - 2);
    const kind: TreePlan['kind'] = mrng() < 0.35 ? 'pine' : 'tree';
    const s = 1 + mrng() * 0.7;
    if (x > TOWN.x0 - 2 && x < TOWN.x1 + 2 && z > TOWN.z0 - 2 && z < TOWN.z1 + 2) continue;
    if (Math.abs(z - TEMPLE_DOOR.z) < 2.6 && x < TOWN.x0) continue;
    if (out.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 2.6)) continue;
    out.trees.push({ x, z, kind, s });
    placed += 1;
  }

  /* the outskirts (V26-57): scattered trees on the grass, clear of the roads, the complexes and the airside */
  const orng = seeded(2657);
  const outPlans = [ITEM_PLANS.airport, ITEM_PLANS.station];
  const inRect = (r: Rect, x: number, z: number, m: number) =>
    x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m;
  let outPlaced = 0;
  for (let k = 0; k < 3000 && outPlaced < 26; k++) {
    const x = OUTSKIRTS.x0 + 1 + orng() * (OUTSKIRTS.x1 - OUTSKIRTS.x0 - 2);
    const z = OUTSKIRTS.z0 + 1 + orng() * (OUTSKIRTS.z1 - OUTSKIRTS.z0 - 2);
    const kind: TreePlan['kind'] = orng() < 0.4 ? 'pine' : 'tree';
    const s = 1 + orng() * 0.6;
    if (
      onOutRoad(x, z) ||
      inRect(OUT_ROAD, x, z, 1.2) ||
      Math.abs(x - OUT_ROAD_X) < STREET_HALF + 1.2
    )
      continue;
    if (
      outPlans.some((p) =>
        inRect(
          { x0: p.x - p.w / 2, x1: p.x + p.w / 2, z0: p.z - p.d / 2, z1: p.z + p.d / 2 },
          x,
          z,
          1.4,
        ),
      )
    )
      continue;
    if (inRect(TRACKS, x, z, 1.2) || inRect(PLATFORM, x, z, 1.2) || inRect(AIRSIDE, x, z, 1.0))
      continue;
    if (Math.hypot(x - TOWER.x, z - TOWER.z) < TOWER.r + 1.5) continue;
    if (SIGNALS.some((g) => Math.hypot(x - g.x, z - g.z) < 1.2)) continue;
    if (out.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 2.8)) continue;
    out.trees.push({ x, z, kind, s });
    outPlaced += 1;
  }

  /* 024 V26-67: a few pines on the grass of the west outskirts, clear of the compound and the path */
  const wrng = seeded(2667);
  const tp = ITEM_PLANS.temple;
  let westPlaced = 0;
  for (let k = 0; k < 2000 && westPlaced < 12; k++) {
    const x = WEST_OUTSKIRTS.x0 + 1 + wrng() * (WEST_OUTSKIRTS.x1 - WEST_OUTSKIRTS.x0 - 2);
    const z = WEST_OUTSKIRTS.z0 + 1 + wrng() * (WEST_OUTSKIRTS.z1 - WEST_OUTSKIRTS.z0 - 2);
    const s = 1.1 + wrng() * 0.5;
    if (inRect(TEMPLE_PATH, x, z, 1.6)) continue;
    if (inRect({ x0: tp.x - tp.w / 2, x1: tp.x + tp.w / 2, z0: tp.z - tp.d / 2, z1: tp.z + tp.d / 2 }, x, z, 2.2))
      continue;
    if (x < WEST_OUTSKIRTS.x0 + 2.2) continue;
    if (out.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 3.2)) continue;
    out.trees.push({ x, z, kind: 'pine', s });
    westPlaced += 1;
  }
  return out;
})();

/** The decoration of the plaza and the streets plus the town's: everything a lamp / bench / planter. */
export const ALL_FURNITURE: readonly Furniture[] = [...FURNITURE, ...TOWN_DECOR.furniture];

/* ---------- what a walk keeps clear of (019 AC-12.4, §7 "Mặt đi được") ---------- */

export type Blocker =
  | { kind: 'disc'; x: number; z: number; r: number }
  | { kind: 'rect'; x0: number; x1: number; z0: number; z1: number }
  | { kind: 'seg'; ax: number; az: number; bx: number; bz: number; half: number };

/** Ground footprint radius of a tree (trunk and the low part of the crown) per unit of scale. */
const TREE_FOOT = { tree: 0.25, cherry: 0.25, pine: 0.45 } as const;
const FURNITURE_FOOT = { lamp: 0.13, bench: 0.55, planter: 0.36 } as const;

const rectOf = (x: number, z: number, w: number, d: number): Blocker => ({
  kind: 'rect',
  x0: x - w / 2,
  x1: x + w / 2,
  z0: z - d / 2,
  z1: z + d / 2,
});

/**
 * Everything on the ground the chibi walks around (V26-48): the buildings of §7 and the houses (with a front row's steps,
 * a villa's portico), the fountain, the gazebo, the carousel, trees, flower beds, hedges, the lot's fence and gate
 * pillars, the park's pillars, lamps, benches and planters. The pond is handled with its bridge (`buildWalkGrid`).
 */
export const BLOCKERS: readonly Blocker[] = [
  { kind: 'disc', x: PLAZA.x, z: PLAZA.z, r: FOUNTAIN_R + 0.15 },
  { kind: 'disc', x: CAROUSEL.x, z: CAROUSEL.z, r: CAROUSEL.r + 0.1 },
  { kind: 'disc', x: GAZEBO.x, z: GAZEBO.z, r: GAZEBO.r + 0.1 },
  // 022: the two posts of the Phố giao tiếp arch
  { kind: 'disc', x: TALK_SIGN.x - TALK_SIGN.half, z: TALK_SIGN.z, r: 0.14 },
  { kind: 'disc', x: TALK_SIGN.x + TALK_SIGN.half, z: TALK_SIGN.z, r: 0.14 },
  // 022 V26-57 (AC-23.4): the barrier forest except the road corridor; the airside, the railway and the tower
  {
    kind: 'rect',
    x0: BARRIER.x0 - 5,
    x1: OUT_ROAD_X - STREET_HALF,
    z0: BARRIER.z0,
    z1: BARRIER.z1,
  },
  {
    kind: 'rect',
    x0: OUT_ROAD_X + STREET_HALF,
    x1: BARRIER.x1 + 5,
    z0: BARRIER.z0,
    z1: BARRIER.z1,
  },
  // 024 V26-67 (AC-2.2): the west forest strip except "Đường lên chùa", and the woods north / south of the west outskirts
  { kind: 'rect', x0: WEST_BARRIER.x0, x1: WEST_BARRIER.x1, z0: WEST_BARRIER.z0 - 5, z1: TEMPLE_PATH.z0 },
  { kind: 'rect', x0: WEST_BARRIER.x0, x1: WEST_BARRIER.x1, z0: TEMPLE_PATH.z1, z1: WEST_BARRIER.z1 + 5 },
  ...WEST_WOODS.map((r): Blocker => ({ kind: 'rect', x0: r.x0 - 5, x1: r.x1, z0: r.z0 - 5, z1: r.z1 + 5 })),
  { kind: 'rect', x0: TRACKS.x0, x1: TRACKS.x1, z0: TRACKS.z0, z1: CROSSING.z0 },
  { kind: 'rect', x0: TRACKS.x0, x1: TRACKS.x1, z0: CROSSING.z1, z1: TRACKS.z1 },
  { kind: 'rect', ...PLATFORM },
  { kind: 'rect', ...APRON },
  { kind: 'rect', ...TAXIWAY },
  { kind: 'rect', ...RUNWAY },
  { kind: 'seg', ax: AIRSIDE.x0, az: AIRSIDE.z0, bx: AIRSIDE.x1, bz: AIRSIDE.z0, half: 0.06 },
  { kind: 'seg', ax: AIRSIDE.x1, az: AIRSIDE.z0, bx: AIRSIDE.x1, bz: AIRSIDE.z1, half: 0.06 },
  { kind: 'seg', ax: AIRSIDE.x1, az: AIRSIDE.z1, bx: AIRSIDE.x0, bz: AIRSIDE.z1, half: 0.06 },
  { kind: 'seg', ax: AIRSIDE.x0, az: AIRSIDE.z1, bx: AIRSIDE.x0, bz: AIRSIDE.z0, half: 0.06 },
  { kind: 'disc', x: TOWER.x, z: TOWER.z, r: TOWER.r + 0.1 },
  ...SIGNALS.map((g): Blocker => ({ kind: 'disc', x: g.x, z: g.z, r: 0.14 })),
  ...CROSSING_POSTS.map((g): Blocker => ({ kind: 'disc', x: g.x, z: g.z, r: 0.12 })),
  ...Object.values(ITEM_PLANS).map((p) => rectOf(p.x, p.z, p.w + 0.08, p.d + 0.08)),
  ...TOWN_DECOR.houses.flatMap((h): Blocker[] => {
    const steps = h.front ? 0.36 : 0;
    const body: Blocker = {
      kind: 'rect',
      x0: h.x - h.w / 2 - 0.04,
      x1: h.x + h.w / 2 + 0.04,
      z0: h.z - h.d / 2 - 0.04,
      z1: h.z + h.d / 2 + 0.04 + steps,
    };
    if (!(h.front && h.style === 'villa')) return [body];
    return [body, rectOf(h.x, h.z + h.d / 2 + 0.45, 1.7, 0.9)];
  }),
  ...TOWN_DECOR.trees.map((t): Blocker => ({
    kind: 'disc',
    x: t.x,
    z: t.z,
    r: TREE_FOOT[t.kind] * t.s,
  })),
  ...TOWN_DECOR.beds.map((b): Blocker => ({ kind: 'disc', x: b.x, z: b.z, r: b.r + 0.08 })),
  ...TOWN_DECOR.hedges.map((h) => rectOf(h.x, h.z, h.w, h.d)),
  ...TOWN_DECOR.pillars.map((p): Blocker => ({ kind: 'disc', x: p.x, z: p.z, r: 0.25 })),
  ...TOWN_DECOR.gatePillars.map((p): Blocker => ({ kind: 'disc', x: p.x, z: p.z, r: 0.28 })),
  ...TOWN_DECOR.fences.map((f): Blocker => ({ kind: 'seg', ...f, half: 0.06 })),
  ...TOWN_DECOR.posts.map((p): Blocker => ({ kind: 'disc', ...p })),
  ...ALL_FURNITURE.map((f): Blocker => ({
    kind: 'disc',
    x: f.x,
    z: f.z,
    r: FURNITURE_FOOT[f.kind],
  })),
];

const segDistance = (x: number, z: number, s: Segment): number => {
  const dx = s.bx - s.ax;
  const dz = s.bz - s.az;
  const len2 = dx * dx + dz * dz;
  const t = len2 ? Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / len2)) : 0;
  return Math.hypot(x - (s.ax + dx * t), z - (s.az + dz * t));
};

/** True when the blocker, grown by `grow` all round, covers (x, z). */
function covers(b: Blocker, x: number, z: number, grow = 0): boolean {
  if (b.kind === 'disc') return Math.hypot(x - b.x, z - b.z) <= b.r + grow;
  if (b.kind === 'rect')
    return x >= b.x0 - grow && x <= b.x1 + grow && z >= b.z0 - grow && z <= b.z1 + grow;
  return segDistance(x, z, b) <= b.half + grow;
}

const POND_BLOCK = POND.r + 0.12;
/** The bridge deck as a walkable strip, reaching a little onto the land at both ends. */
const BRIDGE_DECK: Segment = (() => {
  const ux = -Math.sin(BRIDGE_ANGLE);
  const uz = Math.cos(BRIDGE_ANGLE);
  const half = BRIDGE_HALF_LENGTH + 0.6;
  return {
    ax: BRIDGE_MID.x - ux * half,
    az: BRIDGE_MID.z - uz * half,
    bx: BRIDGE_MID.x + ux * half,
    bz: BRIDGE_MID.z + uz * half,
  };
})();

/**
 * True when (x, z) lies on the walkable ground (§7 "Mặt đi được", V26-48): inside the forest edge, not under a blocker,
 * not in the pond except on the bridge — before keeping the chibi's radius clear and dropping enclosed pieces.
 */
export function onWalkSurface(x: number, z: number): boolean {
  if (!within(MAP, x, z)) return false;
  if (
    Math.hypot(x - POND.x, z - POND.z) <= POND_BLOCK &&
    segDistance(x, z, BRIDGE_DECK) > BRIDGE_DECK_HALF
  )
    return false;
  return !BLOCKERS.some((b) => covers(b, x, z));
}

export interface WalkGrid {
  /** Cells per side; cell (i, j) covers x = -WALK_EDGE + i * CELL … */
  n: number;
  /** 1 = the chibi can stand here (surface, clear of obstacles and edges, connected to the start point). */
  ok: Uint8Array;
}

const toCell = (v: number): number => Math.floor((v + WALK_EDGE) / CELL);
const cellCentre = (i: number): number => -WALK_EDGE + (i + 0.5) * CELL;

/**
 * Rasterises the walkable surface (V26-48): the ground inside the forest edge, minus the pond (but the bridge deck),
 * minus every blocker — each grown by the chibi's radius — and keeps only the cells connected to the start point, so a
 * yard shut in by houses is not walkable and every walkable cell can be reached.
 */
export function buildWalkGrid(): WalkGrid {
  const n = Math.ceil((2 * WALK_EDGE) / CELL);
  const raw = new Uint8Array(n * n);
  const R = CHIBI_RADIUS;
  const span = (lo: number, hi: number): [number, number] => [
    Math.max(0, toCell(lo)),
    Math.min(n - 1, toCell(hi)),
  ];
  const paint = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    inside: (x: number, z: number) => boolean,
    value: 0 | 1,
  ) => {
    const [i0, i1] = span(x0, x1);
    const [j0, j1] = span(z0, z1);
    for (let j = j0; j <= j1; j++) {
      const z = cellCentre(j);
      for (let i = i0; i <= i1; i++) if (inside(cellCentre(i), z)) raw[j * n + i] = value;
    }
  };
  // the ground inside the forest edge
  paint(MAP.x0 + R, MAP.x1 - R, MAP.z0 + R, MAP.z1 - R, () => true, 1);
  // the pond, then its bridge deck between the rails
  const pr = POND_BLOCK + R;
  paint(
    POND.x - pr,
    POND.x + pr,
    POND.z - pr,
    POND.z + pr,
    (x, z) => Math.hypot(x - POND.x, z - POND.z) <= pr,
    0,
  );
  const deck = BRIDGE_DECK_HALF - R;
  paint(
    Math.min(BRIDGE_DECK.ax, BRIDGE_DECK.bx) - deck,
    Math.max(BRIDGE_DECK.ax, BRIDGE_DECK.bx) + deck,
    Math.min(BRIDGE_DECK.az, BRIDGE_DECK.bz) - deck,
    Math.max(BRIDGE_DECK.az, BRIDGE_DECK.bz) + deck,
    (x, z) => segDistance(x, z, BRIDGE_DECK) <= deck,
    1,
  );
  // every blocker, grown by the chibi's radius
  for (const b of BLOCKERS) {
    const [x0, x1, z0, z1] =
      b.kind === 'disc'
        ? [b.x - b.r, b.x + b.r, b.z - b.r, b.z + b.r]
        : b.kind === 'rect'
          ? [b.x0, b.x1, b.z0, b.z1]
          : [
              Math.min(b.ax, b.bx) - b.half,
              Math.max(b.ax, b.bx) + b.half,
              Math.min(b.az, b.bz) - b.half,
              Math.max(b.az, b.bz) + b.half,
            ];
    paint(x0 - R, x1 + R, z0 - R, z1 + R, (x, z) => covers(b, x, z, R), 0);
  }
  // keep what the start point reaches (4-neighbour, like a walk without cutting corners)
  const ok = new Uint8Array(n * n);
  const start = toCell(SPAWN.z) * n + toCell(SPAWN.x);
  if (!raw[start]) return { n, ok };
  const queue = new Int32Array(n * n);
  let head = 0;
  let tail = 0;
  queue[tail++] = start;
  ok[start] = 1;
  while (head < tail) {
    const c = queue[head++] ?? 0;
    const i = c % n;
    if (i > 0 && raw[c - 1] && !ok[c - 1]) {
      ok[c - 1] = 1;
      queue[tail++] = c - 1;
    }
    if (i < n - 1 && raw[c + 1] && !ok[c + 1]) {
      ok[c + 1] = 1;
      queue[tail++] = c + 1;
    }
    if (c >= n && raw[c - n] && !ok[c - n]) {
      ok[c - n] = 1;
      queue[tail++] = c - n;
    }
    if (c < n * n - n && raw[c + n] && !ok[c + n]) {
      ok[c + n] = 1;
      queue[tail++] = c + n;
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
  // every cell the segment passes through (grid traversal; a corner touch checks both side cells)
  const n = g.n;
  let i = toCell(ax);
  let j = toCell(az);
  const iEnd = toCell(bx);
  const jEnd = toCell(bz);
  const dx = bx - ax;
  const dz = bz - az;
  const si = Math.sign(dx);
  const sj = Math.sign(dz);
  const cellOk = (ci: number, cj: number) =>
    ci >= 0 && cj >= 0 && ci < n && cj < n && g.ok[cj * n + ci] === 1;
  // distance along the segment (as a fraction) to the next vertical / horizontal cell border, and per cell
  const edge = (c: number, s: number) => -WALK_EDGE + (c + (s > 0 ? 1 : 0)) * CELL;
  let tMaxX = si ? (edge(i, si) - ax) / dx : Infinity;
  let tMaxZ = sj ? (edge(j, sj) - az) / dz : Infinity;
  const tDeltaX = si ? CELL / Math.abs(dx) : Infinity;
  const tDeltaZ = sj ? CELL / Math.abs(dz) : Infinity;
  if (!cellOk(i, j)) return false;
  for (let guard = 0; guard < 4 * n; guard++) {
    if (i === iEnd && j === jEnd) return true;
    // the segment ends in this cell (float rounding kept us one cell short)
    if (tMaxX > 1 + 1e-9 && tMaxZ > 1 + 1e-9) return cellOk(iEnd, jEnd);
    if (Math.abs(tMaxX - tMaxZ) < 1e-9) {
      // through a corner: both neighbours must be free too
      if (!cellOk(i + si, j) || !cellOk(i, j + sj)) return false;
      i += si;
      j += sj;
      tMaxX += tDeltaX;
      tMaxZ += tDeltaZ;
    } else if (tMaxX < tMaxZ) {
      i += si;
      tMaxX += tDeltaX;
    } else {
      j += sj;
      tMaxZ += tDeltaZ;
    }
    if (!cellOk(i, j)) return false;
  }
  return cellOk(iEnd, jEnd);
}

export interface WalkPath {
  points: { x: number; z: number }[];
  /** Length of the smoothed path and of the raw grid path (QA, AC-12.4). */
  length: number;
  grid: number;
}

/** Search buffers of a grid, made once and reused by every search on it (a whole-map grid has ~300 000 cells). */
const searchBuffers = new WeakMap<
  WalkGrid,
  { gScore: Float32Array; came: Int32Array; closed: Uint8Array }
>();

/**
 * The route from a to b over walkable cells (AC-12.4): weighted A* on the 8-connected grid (no corner cutting), then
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
  let buf = searchBuffers.get(g);
  if (!buf) {
    buf = {
      gScore: new Float32Array(n * n),
      came: new Int32Array(n * n),
      closed: new Uint8Array(n * n),
    };
    searchBuffers.set(g, buf);
  }
  const { gScore, came, closed } = buf;
  gScore.fill(Infinity);
  came.fill(-1);
  closed.fill(0);
  const gi = goal % n;
  const gj = Math.floor(goal / n);
  const h = (c: number) => {
    const dx = Math.abs((c % n) - gi);
    const dz = Math.abs(Math.floor(c / n) - gj);
    // weighted 1.1: at most 1.1 × the shortest grid route (itself ≤ 1.083 × the straight shortest), so with the
    // smoothing below a route stays within AC-12.4's 1.2 ×, and far searches over the whole map stay fast (NFR-2)
    return (dx + dz + (Math.SQRT2 - 2) * Math.min(dx, dz)) * CELL * 1.1;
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
  // string pulling: from each anchor, go on along the grid route while the next point is still in line of sight
  const points = [a];
  let anchor = a;
  let k = 1;
  while (k < raw.length) {
    let far = k;
    for (;;) {
      const q = raw[far + 1];
      if (!q || !clearLine(g, anchor.x, anchor.z, q.x, q.z)) break;
      far += 1;
    }
    const p = raw[far];
    if (!p) break;
    points.push(p);
    anchor = p;
    k = far + 1;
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

/* ---------- "Chỉ đường" destinations (019 REQ-14, REQ-15, §7 "Điểm đến chỉ đường", V26-48, V26-50) ---------- */

/**
 * The destinations of the "Chỉ đường" menu, in §7 order (V26-50): "Khu trò chơi" (the lot's gate — the games merged into
 * one place), "Cửa hàng" (the only building), then three places of the park.
 */
export const DESTINATION_IDS = [
  'gate',
  'store',
  'plaza',
  'bridge',
  'gazebo',
  'lucky',
  'talk',
  // 022 V26-57 (REQ-24): rows #8 "Sân bay" and #9 "Ga tàu" — building destinations (their doors)
  'airport',
  'station',
  // 024 AC-3.1: row #10 "Chùa" — a building destination (its door)
  'temple',
] as const;
export type DestinationId = (typeof DESTINATION_IDS)[number];

/**
 * Where the chibi walks for a destination (§7): the middle of the lot's arched gate, the shop's door point, the start
 * point on the plaza, the middle of the bridge deck, the walkable point nearest the gazebo's centre.
 */
export function destinationPoint(g: WalkGrid, id: DestinationId): CityPoint {
  if (id === 'store') return { ...ITEM_PLANS.store.door };
  if (id === 'lucky') return { ...ITEM_PLANS.lucky.door };
  if (id === 'airport' || id === 'station' || id === 'temple') return { ...ITEM_PLANS[id].door };
  // 022 AC-2.7: the head of Phố giao tiếp, right in front of (south of) its arch
  if (id === 'talk') return { x: TALK_SIGN.x, z: TALK_SIGN.z + 1.2 };
  if (id === 'plaza') return { x: SPAWN.x, z: SPAWN.z };
  if (id === 'bridge') return { x: BRIDGE_MID.x, z: BRIDGE_MID.z };
  if (id === 'gazebo') return nearestWalkable(g, GAZEBO.x, GAZEBO.z);
  return { x: LOT_GATE.x, z: LOT_GATE.z };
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

/** Any point of the walk grid — the outskirts (V26-57) reach beyond ±60. */
const coord = z.number().finite().min(-WALK_EDGE).max(WALK_EDGE);
const cid = z.string().min(1).max(64);
/** Another player: a real HV (object id) or a dev bot (`bot-<n>`, dev / test only). */
export const cityPlayerId = z.string().regex(/^([a-f0-9]{24}|bot-\d{1,4})$/i, 'Invalid id');

export const cityStreamQuerySchema = z.strictObject({
  /** One id per page load: the same tab reconnecting resumes, another tab takes over (AC-1.7). */
  tab: z.string().min(1).max(64),
  mode: z.enum(['3d', '2d']).default('3d'),
  /** Where the HV's chibi stands (a door point on return, the plaza, or the spot on reconnect). */
  x: z.coerce.number().finite().min(-WALK_EDGE).max(WALK_EDGE).optional(),
  z: z.coerce.number().finite().min(-WALK_EDGE).max(WALK_EDGE).optional(),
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
