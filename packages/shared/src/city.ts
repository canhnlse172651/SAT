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
  // V26-69: #18 "Nhà sinh hoạt cộng đồng" — the town's landmark east of the park (scenery: a tap only walks to its door)
  'community',
  // V26-70: #19 "Trang trại bò sữa" — the dairy farm alone in the east outskirts (scenery: a tap walks to its barn door)
  'farm',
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
 * strip runs from the north strip to the map's south edge (the outskirts never meet) and only "Đường lên chùa" crosses it. The zone is a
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
/**
 * V26-70 (owner 2026-12-01): the east outskirts "Ngoại ô phía đông" with the dairy farm, beyond a forest strip east of the
 * meadow — like the west ones: the strip runs from the north strip to the map's south edge and only "Đường vào trang
 * trại" crosses it; the rest of the land east of the strip is forest (`EAST_WOODS`). Same width as the west outskirts, so
 * the map stays symmetric and `WALK_EDGE` (the walk grid) does not grow.
 */
export const EAST_BARRIER: Rect = {
  x0: MEADOW_RECT.x1,
  x1: MEADOW_RECT.x1 + BARRIER_DEPTH,
  z0: MEADOW_RECT.z0,
  z1: OUTSKIRTS.z1,
};
export const EAST_OUTSKIRTS: Rect = {
  x0: EAST_BARRIER.x1,
  x1: EAST_BARRIER.x1 + 37,
  z0: -30,
  z1: 30,
};
/**
 * V26-107 (owner 2026-12-09: «Hướng núi và hướng sông chảy sẽ là phần đất ngoại ô trống còn lại … núi đồi sẽ ở đầu góc
 * hướng chùa đi qua và sông sẽ chạy xuống vùng nông trại ở dưới»): the north outskirts "Ngoại ô phía bắc", the map's fourth
 * side — like the other three beyond a forest strip (≥ 4 m deep, from the west strip to the east one) crossed only by the
 * village lane (`NORTH_LANE`), then open land as deep as the south outskirts over the map's whole width: the mountains in
 * its north-west corner on the temple's side (`MOUNTAINS`), the river winding through it from west to east and down south
 * past the farm (`RIVER`), the riverside hamlets on both banks (`VILLAGE`). The map grows north by the strip and the land.
 */
export const NORTH_BARRIER: Rect = {
  x0: WEST_BARRIER.x0,
  x1: EAST_BARRIER.x1,
  z0: MEADOW_RECT.z0 - BARRIER_DEPTH,
  z1: MEADOW_RECT.z0,
};
export const NORTH_OUTSKIRTS: Rect = {
  x0: WEST_OUTSKIRTS.x0,
  x1: EAST_OUTSKIRTS.x1,
  z0: NORTH_BARRIER.z0 - (OUTSKIRTS.z1 - OUTSKIRTS.z0),
  z1: NORTH_BARRIER.z0,
};
export const MAP: Rect = {
  x0: WEST_OUTSKIRTS.x0,
  x1: EAST_OUTSKIRTS.x1,
  z0: NORTH_OUTSKIRTS.z0,
  z1: OUTSKIRTS.z1,
};
/** The forest west of the strip, north and south of the west outskirts (not walkable, drawn like the strip). */
export const WEST_WOODS: readonly Rect[] = [
  { x0: MAP.x0, x1: WEST_BARRIER.x0, z0: NORTH_OUTSKIRTS.z1, z1: WEST_OUTSKIRTS.z0 },
  { x0: MAP.x0, x1: WEST_BARRIER.x0, z0: WEST_OUTSKIRTS.z1, z1: MAP.z1 },
];
/**
 * V26-107 (owner 2026-12-09): the woods north of the farm open into a river valley — grass, the river on its way south and
 * a few houses of the riverside village (`RIVER`, `VILLAGE`) — joining the north outskirts to the farm's hay field; a
 * fringe of forest stays by the strip.
 */
export const RIVER_VALLEY: Rect = {
  x0: EAST_BARRIER.x1 + 3.5,
  x1: MAP.x1,
  z0: NORTH_OUTSKIRTS.z1,
  z1: EAST_OUTSKIRTS.z0,
};
/**
 * V26-107 (owner 2026-12-10: «cuối con sông sẽ là chảy vào một cái biển hồ vị trí ở nông trại»): the river ends in a large
 * lake at the farm — on a meadow opened in the woods south of its paddies (`LAKE_SHORE`, a fringe of forest kept by the
 * strip, like the valley's), the lake (`FARM_LAKE`) in its middle with grass all round; the river comes down the forest
 * east of the farm and flows into it from the north-east. The water is not walkable (a tap walks to its shore).
 */
export const LAKE_SHORE: Rect = {
  x0: EAST_BARRIER.x1 + 3.5,
  x1: MAP.x1,
  z0: EAST_OUTSKIRTS.z1,
  z1: EAST_OUTSKIRTS.z1 + 38,
};
/**
 * The lake: an ellipse about (x, z) bent out of shape (`farmLakeRadius`) — (V26-109, owner 2026-12-10: «kích thước cho to
 * hơn xíu, và hình dạng của nó phải kiểu k cân đối cho giống thực tế») about a fifth larger than the first one, a wide
 * lobe to the south-west, a flatter north-east shore where the river comes in, bays and points.
 */
export const FARM_LAKE = { x: 81, z: 50.5, rx: 12.8, rz: 11.8 } as const;
/** The distance from the lake's centre to its shore along the bearing `a` (radians, from +x towards +z). */
export function farmLakeRadius(a: number): number {
  const c = Math.cos(a) / FARM_LAKE.rx;
  const s = Math.sin(a) / FARM_LAKE.rz;
  const bend =
    1 +
    0.11 * Math.sin(a - 0.7) +
    0.075 * Math.sin(2 * a + 2.4) +
    0.05 * Math.sin(3 * a + 0.7) +
    0.03 * Math.sin(5 * a + 2.1);
  return bend / Math.hypot(c, s);
}
/** The point `grow` beyond the lake's shore (negative: into the water) along the bearing `a`. */
export function farmLakeShore(a: number, grow: number): { x: number; z: number } {
  const r = farmLakeRadius(a) + grow;
  return { x: FARM_LAKE.x + Math.cos(a) * r, z: FARM_LAKE.z + Math.sin(a) * r };
}
/**
 * (V26-109, owner: «có các bến thuyền nhỏ nhỏ trong biển hồ») the lake's small boat landings: a plank jetty `len` long from
 * the shore at the bearing `a` straight to the lake's centre, a boat moored beside it (drawn on the web).
 */
export const FARM_LAKE_DOCKS: readonly { a: number; len: number }[] = [
  { a: -2.2, len: 2.6 },
  { a: -2.95, len: 3.2 },
  { a: 2.35, len: 3.4 },
  { a: 1.3, len: 2.4 },
];
/**
 * (V26-111, owner 2026-12-10, a second reference picture: «thiết kế cái hồ như tương tự vậy») the lake's rocks: a rocky
 * stretch of the south-east shore — boulders half in the water and a second row on the bank — and a few rocks out in the
 * water, each `[bearing, grow beyond the shore, radius]`. Obstacles (discs); the web draws them as grey boulders with foam.
 */
export const FARM_LAKE_ROCKS: readonly { x: number; z: number; r: number }[] = (
  [
    [0.22, 0.15, 0.7],
    [0.34, 0.5, 0.85],
    [0.46, 0.1, 0.65],
    [0.58, 0.55, 0.9],
    [0.7, 0.05, 0.7],
    [0.82, 0.45, 0.75],
    [0.93, 0.15, 0.55],
    [0.4, 1.45, 0.55],
    [0.64, 1.5, 0.6],
    [-2.6, -4.2, 0.7],
    [2.0, -4.0, 0.6],
    [0.62, -2.6, 0.5],
    [-1.25, -3.4, 0.55],
    [1.78, -2.2, 0.45],
  ] as const
).map(([a, g, r]) => ({ ...farmLakeShore(a, g), r }));
/** True on the farm's lake. */
export function inFarmLake(x: number, z: number): boolean {
  const dx = x - FARM_LAKE.x;
  const dz = z - FARM_LAKE.z;
  return Math.hypot(dx, dz) < farmLakeRadius(Math.atan2(dz, dx));
}
/**
 * V26-70: the forest east of the strip, north (V26-107: only the fringe west of the valley) and south of the farm
 * (2026-12-10: only the fringe west of the lake's meadow and the woods beyond it).
 */
export const EAST_WOODS: readonly Rect[] = [
  { x0: EAST_BARRIER.x1, x1: RIVER_VALLEY.x0, z0: NORTH_OUTSKIRTS.z1, z1: EAST_OUTSKIRTS.z0 },
  { x0: EAST_BARRIER.x1, x1: LAKE_SHORE.x0, z0: EAST_OUTSKIRTS.z1, z1: LAKE_SHORE.z1 },
  { x0: EAST_BARRIER.x1, x1: MAP.x1, z0: LAKE_SHORE.z1, z1: MAP.z1 },
];
export const FOREST_DEPTH = 7.5;
/** Half size of the square the walk grid covers (it contains `MAP`). */
export const WALK_EDGE = Math.max(-MAP.x0, MAP.x1, -MAP.z0, MAP.z1);

/** Street centre lines bounding the central park and the Khu trò chơi lot (V26-47): no street crosses them. */
export const PARK_BLOCK: Rect = { x0: -10, x1: 10, z0: -10, z1: 10 };
export const LOT_BLOCK: Rect = { x0: 0, x1: 20, z0: -22, z1: -10 };
/** V26-69: the community house's 2 × 2 blocks east of the park (no street crosses them either). */
export const COMMUNITY_BLOCK: Rect = { x0: 10, x1: 30, z0: -10, z1: 10 };
/**
 * V26-70 / V26-71 (owner 2026-12-01): every topic building of the town is a landmark on 2 × 2 blocks of its own (no
 * street through them), spread round the park — Nhà hàng NW, Trà sữa & cà phê N, Khách sạn NE, Bệnh viện W, Siêu thị &
 * chợ SW, Ngân hàng & bưu điện S, Đi lại & hỏi đường SE —, its building at the back, a forecourt facing the street south.
 */
export const TOPIC_BLOCKS = {
  conv1: { x0: -40, x1: -20, z0: -32, z1: -10 },
  conv2: { x0: 20, x1: 40, z0: -32, z1: -10 },
  conv3: { x0: -30, x1: -10, z0: 20, z1: 40 },
  conv4: { x0: -20, x1: 0, z0: -42, z1: -22 },
  conv5: { x0: 20, x1: 40, z0: 10, z1: 30 },
  conv6: { x0: -40, x1: -20, z0: 0, z1: 20 },
  conv7: { x0: 0, x1: 20, z0: 20, z1: 40 },
} as const satisfies Record<string, Rect>;
export type TopicBuildingId = keyof typeof TOPIC_BLOCKS;
export const TOPIC_BUILDING_IDS = Object.keys(TOPIC_BLOCKS) as TopicBuildingId[];
/** V26-74: the block of the lucky number shop (#7) alone, south-east of the park (south of the community house). */
export const LUCKY_BLOCK: Rect = { x0: 10, x1: 20, z0: 10, z1: 20 };
/** V26-70: the hospital's 2 × 2 blocks west of the park. */
export const HOSPITAL_BLOCK: Rect = TOPIC_BLOCKS.conv6;
/** True inside the 2 × 2 blocks of a topic building. */
const inTopicBlock = (x: number, z: number, strict = true): boolean =>
  TOPIC_BUILDING_IDS.some((id) => {
    const r = TOPIC_BLOCKS[id];
    return strict
      ? x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1
      : x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  });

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
  /**
   * V26-76: which way the building's front faces, radians about y from +z (0 = south, π/2 = east, π = north, −π/2 =
   * west); `w` / `d` are always the footprint along x / z of the map. Missing = 0.
   */
  ry?: number;
}

/** A building on the north side of street `street`, front and door facing it (+z); door point on the sidewalk. */
const front = (x: number, street: number, w: number, d = 3): ItemPlan => ({
  x,
  z: street - STREET_HALF - d / 2,
  w,
  d,
  door: { x, z: street - (ROAD_HALF + STREET_HALF) / 2 },
});
/**
 * V26-71: a topic landmark at the back of its 2 × 2 blocks (0.5 inside the sidewalk), centred, its front and door
 * facing the forecourt (+z); the door point right in front of the entrance.
 */
const landmark = (id: TopicBuildingId, w: number, d: number): ItemPlan => {
  const r = TOPIC_BLOCKS[id];
  const x = (r.x0 + r.x1) / 2;
  const z = r.z0 + STREET_HALF + 0.5 + d / 2;
  return { x, z, w, d, door: { x, z: z + d / 2 + 0.55 } };
};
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
/**
 * V26-69 (owner 2026-12-01): the 7 topic buildings no longer stand on one street (Phố giao tiếp, its arch and signboard
 * are gone) — each has its own block of the town, spread round the park (NW, N, NE, W, SW, S, SE), still fronting a
 * street. The community house takes the east side; civic places replace whole blocks of houses (`CIVIC_LAYOUTS`).
 */
/** The community house (#18): its building at the back of its compound, the forecourt in front facing street z = 10. */
export const COMMUNITY = { x: 20, z: -4.1, w: 12.4, d: 7.0 } as const;
/**
 * V26-70 (owner 2026-12-01): "Bệnh viện & nhà thuốc" (conv6) is a landmark like the community house — its main building
 * (entrance canopy included) at the back of its 2 × 2 blocks, a forecourt with the drop-off, ambulances and a garden in
 * front facing street z = 20.
 */
export const HOSPITAL = { x: -30, z: 6.2, w: 13.6, d: 7.6 } as const;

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
/**
 * Two N–S tracks on sleepers, running into the barrier forest and the outer belt (§7 #16); the rails' centre lines.
 * V26-107: 6 units into the belt (was 3) — the map grew north and zoom 0 shrank, so the web cuts the forests along them to
 * keep ≥ 40 px of tracks in view at 360×640 (022 NFR-17).
 */
export const TRACK_XS = [-27.6, -25.4] as const;
export const TRACKS: Rect = { x0: -28.4, x1: -24.6, z0: BARRIER.z0 + 2, z1: OUTSKIRTS.z1 + 6 };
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

/**
 * V26-70: "Đường vào trang trại" — a country lane continuing the town's middle east–west street (z = 0) from the town's
 * east edge across the meadow and the forest strip to the farm's gate; the farm lane runs on inside to its yard.
 */
export const FARM_GATE = { x: EAST_BARRIER.x1 + 3.4, z: 0, half: 1.55 } as const;
export const FARM_PATH: Rect = {
  x0: TOWN.x1 - 0.3,
  x1: FARM_GATE.x,
  z0: -1.2,
  z1: 1.2,
};
/** True on "Đường vào trang trại" (V26-70). */
export function onFarmPath(x: number, z: number): boolean {
  return x >= FARM_PATH.x0 && x <= FARM_PATH.x1 && z >= FARM_PATH.z0 && z <= FARM_PATH.z1;
}
/** The farm's red barn (the item #19), north of the farmyard, its big doors facing the yard (+z). */
export const BARN = { x: EAST_OUTSKIRTS.x0 + 19, z: -8.6, w: 8.4, d: 6.2 } as const;
/**
 * V26-70 (owner 2026-12-01, second request): south of the farm lane wet rice paddies — flooded fields (not walkable)
 * between earthen bunds, two wide bunds crossing them (walkable: `FARM_BUNDS`) — and one large windmill on a mound in the
 * paddies' corner by the lane (`FARM_MILL`, its tower and mound an obstacle).
 */
export const FARM_BUNDS = { x: EAST_OUTSKIRTS.x0 + 19, z: 16.5, half: 0.6 } as const;
export const FARM_MILL = { x: EAST_OUTSKIRTS.x0 + 33.1, z: 7.25, r: 2.6 } as const;
export const FARM_PADDIES: readonly { x: number; z: number; w: number; d: number }[] = (() => {
  const X0 = EAST_OUTSKIRTS.x0;
  const gap = 0.4;
  const split = (a: number, b: number, n: number): [number, number][] => {
    const w = (b - a - gap * (n - 1)) / n;
    return Array.from({ length: n }, (_, i): [number, number] => [
      a + i * (w + gap),
      a + i * (w + gap) + w,
    ]);
  };
  const xs = [
    ...split(X0 + 4.2, FARM_BUNDS.x - FARM_BUNDS.half, 3),
    ...split(FARM_BUNDS.x + FARM_BUNDS.half, X0 + 35.5, 3),
  ];
  const zs = [
    ...split(4.5, FARM_BUNDS.z - FARM_BUNDS.half, 2),
    ...split(FARM_BUNDS.z + FARM_BUNDS.half, 28.5, 2),
  ];
  const out: { x: number; z: number; w: number; d: number }[] = [];
  for (const [x0, x1] of xs)
    for (const [z0, z1] of zs) {
      // the windmill's mound takes the corner field by the lane
      if (x1 > FARM_MILL.x - FARM_MILL.r && z0 < FARM_MILL.z + FARM_MILL.r) continue;
      out.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0 });
    }
  return out;
})();

/* ---------- V26-107: the north outskirts — the mountains, the river and the riverside village ("bản làng") ---------- */

/**
 * V26-107: the mountains at the north-west end of the north outskirts, on the temple's side — their foot is the part of
 * an ellipse about a point beyond the map's north-west corner that lies in the map (never walkable); the range rises from
 * it and goes on beyond the forest belt round that corner. The web draws slopes, ridges, cliffs, snow, forest and haze
 * round the summits (`MOUNTAIN_PEAKS`).
 *
 * Owner 2026-12-10 («phần núi chi tiết hơn và diện tích nhỏ lại, chỉ 1/3 hiện tại»): the whole range is drawn at 1 / √3 of
 * its first size about the map's north-west corner (`MOUNTAIN_SCALE` — a third of the area, in the map and beyond it), its
 * summits 0.65 × as high (`MOUNTAIN_HEIGHT`), with more summits, spurs and finer ridges.
 */
export const MOUNTAIN_SCALE = 1 / Math.sqrt(3);
export const MOUNTAIN_HEIGHT = 0.65;
/** A point of the first range (V26-107, 2026-12-09) moved to the smaller one: towards the map's north-west corner. */
const shrink = (x: number, z: number) => ({
  x: MAP.x0 + (x - MAP.x0) * MOUNTAIN_SCALE,
  z: MAP.z0 + (z - MAP.z0) * MOUNTAIN_SCALE,
});
export const MOUNTAINS = {
  ...shrink(-110, -105),
  rx: 50.5 * MOUNTAIN_SCALE,
  rz: 46.2 * MOUNTAIN_SCALE,
} as const;
/** True on the mountains (inside their foot). */
export function inMountains(x: number, z: number): boolean {
  const u = (x - MOUNTAINS.x) / MOUNTAINS.rx;
  const v = (z - MOUNTAINS.z) / MOUNTAINS.rz;
  return u * u + v * v < 1;
}
/** A summit of the range: where it stands, its height and the radius of its foot (map units). */
export interface Peak {
  x: number;
  z: number;
  h: number;
  r: number;
}
/** The first range's summits (x, z, h, r) moved and scaled (height × `MOUNTAIN_HEIGHT`, their feet × 0.85: slopes as steep as before). */
const firstPeak = (x: number, z: number, h: number, r: number): Peak => ({
  ...shrink(x, z),
  h: h * MOUNTAIN_HEIGHT,
  r: r * 0.85,
});
export const MOUNTAIN_PEAKS: readonly Peak[] = [
  // in the map's corner and its belt (the near rank: wooded feet, rocky tops)
  firstPeak(-88, -88, 24, 13),
  firstPeak(-76, -87, 16, 9),
  firstPeak(-91, -72, 18, 10),
  firstPeak(-66, -99, 13, 9),
  // their spurs and lesser tops (2026-12-10)
  { x: -81.0, z: -92.2, h: 9.4, r: 6.8 },
  { x: -88.0, z: -94.6, h: 12.7, r: 8.4 },
  { x: -95.0, z: -94.5, h: 14.0, r: 9.0 },
  { x: -94.6, z: -75.4, h: 7.8, r: 6.3 },
  { x: -76.8, z: -98.6, h: 7.3, r: 6.6 },
  // just beyond the belt round the corner (the middle rank)
  firstPeak(-112, -98, 36, 20),
  firstPeak(-100, -116, 32, 18),
  firstPeak(-124, -80, 34, 18),
  firstPeak(-114, -58, 28, 13),
  firstPeak(-84, -112, 30, 16),
  firstPeak(-58, -110, 26, 12),
  { x: -110.5, z: -77.5, h: 18.8, r: 10.4 },
  { x: -82.0, z: -108.0, h: 17.6, r: 11.1 },
  { x: -97.0, z: -108.4, h: 21.5, r: 12.4 },
  { x: -115.0, z: -97.0, h: 22.4, r: 13.3 },
  // the far rank, the highest (snow), the hazier
  firstPeak(-140, -118, 62, 34),
  firstPeak(-112, -140, 56, 30),
  firstPeak(-152, -88, 50, 30),
  firstPeak(-84, -138, 46, 26),
  firstPeak(-170, -140, 70, 40),
  { x: -133.0, z: -104.0, h: 37.7, r: 23.7 },
  { x: -117.0, z: -128.0, h: 42.3, r: 26.0 },
  { x: -145.0, z: -98.0, h: 35.1, r: 26.0 },
  { x: -100.0, z: -131.0, h: 32.5, r: 22.6 },
];

/** A point of the river's centre line with the half width of its water there. */
export interface RiverPoint {
  x: number;
  z: number;
  h: number;
}

/**
 * The river's course (control points, source → mouth): from its lake on a shoulder of the mountains, over a cascade and
 * out of the mountains' foot, winding east through the north outskirts (a footbridge at each hamlet, the lane's bridge
 * between them — a bridge stands where the river runs east–west), turning south at the north-east into the valley north
 * of the farm (a meander round the village, a straight reach under its footbridge), out through the map's east edge,
 * on south through the forest east of the farm and (owner 2026-12-10) west into the lake at the farm (`FARM_LAKE`).
 */
const RIVER_COURSE: readonly RiverPoint[] = [
  // (2026-12-10: from the smaller range — its source lake in the corner, the cascade, out of the foot at x ≈ -82.5)
  { x: -91.1, z: -86.3, h: 0.6 },
  { x: -89.3, z: -85.3, h: 0.65 },
  { x: -87.5, z: -84.3, h: 0.75 },
  { x: -85.8, z: -83.3, h: 0.85 },
  { x: -84.0, z: -82.4, h: 1.2 },
  { x: -82.0, z: -81.4, h: 1.7 },
  { x: -79.5, z: -80.2, h: 1.7 },
  { x: -76.6, z: -78.9, h: 1.7 },
  { x: -73.4, z: -77.6, h: 1.7 },
  { x: -70.0, z: -76.2, h: 1.7 },
  { x: -65.0, z: -74.8, h: 1.7 },
  { x: -59.0, z: -74.0, h: 1.7 },
  { x: -53.0, z: -74.8, h: 1.7 },
  { x: -47.5, z: -76.8, h: 1.7 },
  { x: -42.0, z: -78.6, h: 1.7 },
  { x: -37.0, z: -79.0, h: 1.7 },
  { x: -32.0, z: -78.6, h: 1.7 },
  { x: -26.5, z: -77.0, h: 1.7 },
  { x: -21.0, z: -75.0, h: 1.7 },
  { x: -15.0, z: -73.4, h: 1.7 },
  { x: -9.5, z: -72.6, h: 1.7 },
  { x: -5.0, z: -72.6, h: 1.7 },
  { x: 0.0, z: -72.5, h: 1.7 },
  { x: 5.0, z: -72.6, h: 1.7 },
  { x: 10.0, z: -73.4, h: 1.7 },
  { x: 15.5, z: -75.2, h: 1.7 },
  { x: 21.0, z: -77.4, h: 1.7 },
  { x: 27.0, z: -79.0, h: 1.7 },
  { x: 33.0, z: -79.6, h: 1.7 },
  { x: 38.0, z: -79.8, h: 1.7 },
  { x: 43.0, z: -79.6, h: 1.7 },
  { x: 48.5, z: -78.2, h: 1.7 },
  { x: 53.5, z: -75.8, h: 1.7 },
  { x: 58.5, z: -73.2, h: 1.7 },
  { x: 64.0, z: -71.2, h: 1.7 },
  { x: 70.0, z: -70.4, h: 1.7 },
  { x: 75.4, z: -68.6, h: 1.7 },
  { x: 79.2, z: -64.8, h: 1.7 },
  { x: 80.6, z: -60.4, h: 1.7 },
  { x: 80.4, z: -56.0, h: 1.7 },
  { x: 79.2, z: -52.0, h: 1.7 },
  { x: 76.4, z: -49.2, h: 1.7 },
  { x: 73.2, z: -46.8, h: 1.7 },
  { x: 72.0, z: -43.4, h: 1.7 },
  { x: 73.6, z: -40.2, h: 1.7 },
  { x: 76.0, z: -38.5, h: 1.7 },
  { x: 77.8, z: -38.5, h: 1.7 },
  { x: 79.6, z: -38.5, h: 1.7 },
  { x: 81.4, z: -38.5, h: 1.7 },
  { x: 83.2, z: -38.5, h: 1.7 },
  { x: 85.0, z: -38.5, h: 1.7 },
  { x: 86.8, z: -38.5, h: 1.7 },
  { x: 89.8, z: -39.2, h: 1.7 },
  { x: 92.6, z: -37.8, h: 1.7 },
  { x: 95.0, z: -35.8, h: 1.7 },
  { x: 97.4, z: -33.4, h: 1.75 },
  { x: 99.2, z: -29.6, h: 1.75 },
  { x: 99.9, z: -22, h: 1.75 },
  { x: 99.3, z: -13, h: 1.75 },
  { x: 99.8, z: -4, h: 1.75 },
  { x: 100.5, z: 5, h: 1.75 },
  { x: 99.7, z: 14, h: 1.75 },
  { x: 99.3, z: 23, h: 1.75 },
  // (2026-12-10) past the paddies it bends west out of the forest into the lake at the farm
  { x: 99.9, z: 31, h: 1.8 },
  { x: 99.0, z: 37.0, h: 1.9 },
  { x: 97.2, z: 41.2, h: 1.9 },
  { x: 94.6, z: 44.6, h: 1.95 },
  { x: 91.6, z: 46.8, h: 1.95 },
  { x: 88.6, z: 47.8, h: 2.6 },
];

/** The river's centre line, smoothed (Catmull-Rom, 4 steps per course segment): what is drawn and what the walk avoids. */
export const RIVER: readonly RiverPoint[] = (() => {
  const c = RIVER_COURSE;
  const out: RiverPoint[] = [];
  const at = (i: number): RiverPoint => c[Math.max(0, Math.min(c.length - 1, i))] ?? c[0]!;
  for (let i = 0; i < c.length - 1; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    for (let k = 0; k < 4; k++) {
      const t = k / 4;
      const t2 = t * t;
      const t3 = t2 * t;
      const cr = (a: number, b: number, d: number, e: number) =>
        0.5 *
        (2 * b + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t2 + (-a + 3 * b - 3 * d + e) * t3);
      out.push({
        x: cr(p0.x, p1.x, p2.x, p3.x),
        z: cr(p0.z, p1.z, p2.z, p3.z),
        h: p1.h + (p2.h - p1.h) * t,
      });
    }
  }
  const end = at(c.length - 1);
  out.push({ ...end });
  return out;
})();

/**
 * The river's water inside the map (a little wider than drawn, so the chibi's feet stay on the bank): segments of the
 * centre line with their half width. Like the park's pond the walk grid clears it and then opens the bridges' decks.
 */
export const RIVER_WATER: readonly (Segment & { half: number })[] = (() => {
  const grow = 0.05;
  const out: (Segment & { half: number })[] = [];
  for (let i = 1; i < RIVER.length; i++) {
    const p = RIVER[i - 1];
    const q = RIVER[i];
    if (!p || !q) continue;
    const m = Math.max(p.h, q.h) + 1;
    if (
      Math.max(p.x, q.x) + m <= MAP.x0 ||
      Math.min(p.x, q.x) - m >= MAP.x1 ||
      Math.max(p.z, q.z) + m <= MAP.z0 ||
      Math.min(p.z, q.z) - m >= MAP.z1
    )
      continue;
    out.push({ ax: p.x, az: p.z, bx: q.x, bz: q.z, half: Math.max(p.h, q.h) + grow });
  }
  return out;
})();

/** How far (x, z) lies from the river's water (negative in it). */
export function riverClearance(x: number, z: number): number {
  let best = Infinity;
  for (const s of RIVER_WATER) {
    const dx = s.bx - s.ax;
    const dz = s.bz - s.az;
    const len2 = dx * dx + dz * dz;
    const t = len2 ? Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / len2)) : 0;
    const d = Math.hypot(x - (s.ax + dx * t), z - (s.az + dz * t)) - s.half;
    if (d < best) best = d;
  }
  return best;
}

/**
 * A wooden bridge over the river where it runs east–west: its deck runs across the river (along z), `half` = half its
 * width (along the river), `len` = half its length (bank to bank). The walk crosses only on the decks.
 */
export interface RiverBridge {
  x: number;
  z: number;
  half: number;
  len: number;
}
/** The lane's bridge (as wide as the lane), the footbridges of the west and east hamlets, the valley's footbridge. */
export const LANE_BRIDGE: RiverBridge = { x: 0, z: -72.5, half: 1.2, len: 2.4 };
export const RIVER_BRIDGES: readonly RiverBridge[] = [
  { x: -37, z: -79.0, half: 0.7, len: 2.4 },
  LANE_BRIDGE,
  { x: 38, z: -79.8, half: 0.7, len: 2.4 },
  { x: 81.4, z: -38.5, half: 0.7, len: 2.4 },
];
/** True on a bridge's deck (between its rails). */
export function onRiverBridge(x: number, z: number): boolean {
  return RIVER_BRIDGES.some((b) => Math.abs(x - b.x) <= b.half && Math.abs(z - b.z) <= b.len);
}

/**
 * V26-107: the village lane ("đường làng") — a packed-earth lane continuing the town's street x = 0 north from the town's
 * edge across the meadow and the north strip to the lane's bridge (the only way through the strip).
 */
export const NORTH_LANE: Rect = {
  x0: LANE_BRIDGE.x - 1.2,
  x1: LANE_BRIDGE.x + 1.2,
  z0: LANE_BRIDGE.z + LANE_BRIDGE.len,
  z1: TOWN.z0 + 0.3,
};
/** True on the village lane (V26-107). */
export function onNorthLane(x: number, z: number): boolean {
  return x >= NORTH_LANE.x0 && x <= NORTH_LANE.x1 && z >= NORTH_LANE.z0 && z <= NORTH_LANE.z1;
}

/** A box w × d about (x, z) turned by `ry` about y: its front (local +z) faces (sin ry, cos ry). */
export interface TurnedBox {
  x: number;
  z: number;
  w: number;
  d: number;
  ry: number;
}

/**
 * The village's house styles (V26-109): a log cabin like the farm's, a stilt house ("nhà sàn") with a steep thatched
 * roof, a thatched cottage with earthen walls ("nhà tranh vách đất"), a tiled three-bay house with a front verandah
 * ("nhà ngói"), a small granary on posts.
 */
export const VILLAGE_STYLES = ['log', 'stilt', 'thatch', 'tile', 'granary'] as const;
export type VillageStyle = (typeof VILLAGE_STYLES)[number];

/** One of the village's small houses: footprint w × d in its own frame (door side = +z), turned by `ry`. */
export interface VillageHouse extends TurnedBox {
  style: VillageStyle;
  /** Index into the web's roof colours. */
  roof: number;
}

/** A packed-earth trail of the village: a polyline `w` wide (drawn only; it lies on the walkable grass). */
export interface VillageTrail {
  w: number;
  pts: readonly (readonly [number, number])[];
}

/**
 * V26-110 (owner 2026-12-10, reference picture): every house stands on a raised stone pad — `side` beyond its walls left
 * and right, `back` behind, `front` before its door (the forecourt with its steps); the pad is the obstacle, the door is
 * reached just before the steps.
 */
export const VILLAGE_PAD = { side: 0.5, back: 0.4, front: 1.0, h: 0.2 } as const;

/** The stone pad of a village house (V26-110), turned like the house. */
export function villagePad(h: TurnedBox): TurnedBox {
  const off = (VILLAGE_PAD.front - VILLAGE_PAD.back) / 2;
  return {
    x: h.x + Math.sin(h.ry) * off,
    z: h.z + Math.cos(h.ry) * off,
    w: h.w + 2 * VILLAGE_PAD.side,
    d: h.d + VILLAGE_PAD.back + VILLAGE_PAD.front,
    ry: h.ry,
  };
}

/** The point `m` before the front edge (local +z) of a turned box. */
export function frontOfBox(r: TurnedBox, m: number): { x: number; z: number } {
  return { x: r.x + Math.sin(r.ry) * (r.d / 2 + m), z: r.z + Math.cos(r.ry) * (r.d / 2 + m) };
}

/**
 * V26-110: a riverside hut on the bank, its door (local +z) facing the land, a wooden deck `deck` long behind it reaching
 * out over the water (a boat moored at its end).
 */
export interface VillageHut extends TurnedBox {
  deck: number;
}

/** The hut with its deck as one box (the obstacle; its part over the water is water anyway). */
export function hutWithDeck(h: VillageHut): TurnedBox {
  const off = -h.deck / 2;
  return {
    x: h.x + Math.sin(h.ry) * off,
    z: h.z + Math.cos(h.ry) * off,
    w: h.w,
    d: h.d + h.deck,
    ry: h.ry,
  };
}

/** V26-110: a sandy yard (an ellipse rx × rz turned by `ry`) before a house's steps or at a bridge's head — walkable. */
export interface VillageClearing {
  x: number;
  z: number;
  rx: number;
  rz: number;
  ry: number;
}

/** V26-110: a clump of bushes (`f` picks its flowers, 0 = none), an obstacle. */
export interface VillageBush extends Disc {
  f: number;
}

/** V26-110: an areca palm ("cây cau"), its trunk an obstacle; `s` scales it. */
export interface VillagePalm extends Disc {
  s: number;
}

/**
 * The riverside village (V26-107; V26-109, owner 2026-12-10: «các kiến trúc ngôi nhà 2 bên bờ sông đang bị giống nhau …
 * vị trí nó phải như một bản làng, không được quy hoạch đồng đều như trong thành phố, và có trồng lúa nước 2 bên bờ
 * sông»): hamlets at the west and east footbridges, at the lane's bridge and in the valley north of the farm, each a
 * loose cluster of houses of different styles and sizes turned to their own footpaths at odd angles (no two in line);
 * meandering trails along both banks at a changing distance from the water, joined to the bridges; small wet rice
 * paddies in terraced groups on both banks (each field an obstacle); fenced vegetable plots, haystacks, bamboo clumps, a
 * water wheel, a jetty with a moored boat, trees. V26-110 (owner 2026-12-10, after a reference picture: «phần nhà và ruộng
 * lúa 2 bên bờ sông không được đẹp lắm, làm theo layout này»): every house on a raised stone pad with a sandy yard before
 * its steps, wide sandy trails, riverside huts on decks over the water, bushes hugging the pads and the banks, areca
 * palms, the rice in compact terraces whose fields share their bunds. Scenery: no name, no tap action, no "Chỉ đường"
 * row. Laid out once by a seeded generator; the numbers are its output.
 */
export const VILLAGE = {
  houses: [
    { x: -58.1, z: -87, w: 4, d: 2.8, ry: 0.56, style: 'stilt', roof: 2 },
    { x: -44.6, z: -87.6, w: 2.9, d: 2.3, ry: -0.34, style: 'thatch', roof: 1 },
    { x: -31.5, z: -85.8, w: 2.9, d: 2.5, ry: -0.72, style: 'log', roof: 0 },
    { x: -21.8, z: -83, w: 1.8, d: 1.8, ry: -0.23, style: 'granary', roof: 2 },
    { x: 18.1, z: -68.7, w: 3.7, d: 2.8, ry: 2.54, style: 'tile', roof: 0 },
    { x: 7.1, z: -64.5, w: 2.9, d: 2.1, ry: -2.91, style: 'thatch', roof: 2 },
    { x: 35, z: -70.4, w: 2.8, d: 2.4, ry: 2.96, style: 'log', roof: 2 },
    { x: 48.4, z: -66.1, w: 4, d: 2.5, ry: 2.61, style: 'stilt', roof: 2 },
    { x: 27.7, z: -67.7, w: 3.8, d: 2.7, ry: -2.69, style: 'tile', roof: 2 },
    { x: 42, z: -66.8, w: 1.7, d: 1.7, ry: 2.74, style: 'granary', roof: 2 },
    { x: 92.1, z: -45.9, w: 2.8, d: 2.3, ry: -0.22, style: 'thatch', roof: 0 },
    { x: 90.5, z: -52.8, w: 3.7, d: 2.8, ry: -1.91, style: 'tile', roof: 1 },
    { x: -46.7, z: -71.1, w: 2.6, d: 2.4, ry: 2.28, style: 'log', roof: 2 },
    { x: -54.9, z: -69.2, w: 2.9, d: 2.4, ry: -1.4, style: 'thatch', roof: 0 },
    { x: 64.1, z: -81.3, w: 3.7, d: 2.6, ry: -0.46, style: 'tile', roof: 1 },
    { x: 50.4, z: -83.4, w: 1.7, d: 1.7, ry: -1.79, style: 'granary', roof: 0 },
  ] as readonly VillageHouse[],
  huts: [
    { x: -48.5, z: -79.5, w: 1.9, d: 1.8, ry: -2.84, deck: 1.3 },
    { x: -27.4, z: -74.3, w: 1.7, d: 1.6, ry: -0.4, deck: 1.4 },
    { x: 5.9, z: -75.7, w: 2, d: 1.9, ry: -3.11, deck: 1.3 },
    { x: 33.2, z: -76.7, w: 1.8, d: 1.7, ry: 0.19, deck: 1.4 },
    { x: 54.8, z: -78.3, w: 2, d: 1.5, ry: 2.71, deck: 1.4 },
    { x: 91.9, z: -34.6, w: 1.8, d: 1.7, ry: -0.82, deck: 1.5 },
  ] as readonly VillageHut[],
  clearings: [
    { x: -56.4, z: -83.5, rx: 1.7, rz: 2.3, ry: 0.21 },
    { x: -45.4, z: -84.5, rx: 1.8, rz: 1.5, ry: 0.03 },
    { x: -33.6, z: -83.3, rx: 1.8, rz: 1.4, ry: -0.59 },
    { x: -22.4, z: -80.4, rx: 1.7, rz: 1.2, ry: -0.2 },
    { x: 20.5, z: -71.9, rx: 1.6, rz: 2.3, ry: 2.43 },
    { x: 6.3, z: -67.4, rx: 1.4, rz: 1.4, ry: -2.79 },
    { x: 35.5, z: -73.4, rx: 1.7, rz: 1.2, ry: 3.1 },
    { x: 50.1, z: -68.9, rx: 1.5, rz: 1.5, ry: 2.63 },
    { x: 26.4, z: -71.5, rx: 1.6, rz: 2.5, ry: -3.11 },
    { x: 43.4, z: -70.1, rx: 1.8, rz: 2.7, ry: 2.72 },
    { x: 91.1, z: -43.1, rx: 1.6, rz: 1.3, ry: -0.98 },
    { x: 87.4, z: -53.8, rx: 1.7, rz: 1.3, ry: -1.79 },
    { x: -44.4, z: -73.3, rx: 1.6, rz: 1.4, ry: 2.68 },
    { x: -58.1, z: -69.3, rx: 1.7, rz: 1.8, ry: -2.34 },
    { x: 62.8, z: -78, rx: 1.9, rz: 1.8, ry: -0.15 },
    { x: 47.6, z: -83.4, rx: 1.5, rz: 1.6, ry: -0.87 },
    { x: -37, z: -82.4, rx: 1.6, rz: 1.3, ry: 0 },
    { x: -37, z: -75.5, rx: 1.6, rz: 1.3, ry: 0 },
    { x: 0, z: -69, rx: 1.6, rz: 1.3, ry: 0 },
    { x: 38, z: -83.2, rx: 1.6, rz: 1.3, ry: 0 },
    { x: 38, z: -76.3, rx: 1.6, rz: 1.3, ry: 0 },
    { x: 81.4, z: -41.9, rx: 1.6, rz: 1.3, ry: 0 },
    { x: 81.4, z: -35, rx: 1.6, rz: 1.3, ry: 0 },
  ] as readonly VillageClearing[],
  paddies: [
    { x: 13.5, z: -85.4, w: 2, d: 2.9, ry: 1.88 },
    { x: 16.4, z: -85.8, w: 2.1, d: 2.6, ry: 1.88 },
    { x: 15.7, z: -88, w: 2.1, d: 2.6, ry: 1.88 },
    { x: 19.2, z: -86.6, w: 2.1, d: 2.7, ry: 1.88 },
    { x: -25.4, z: -88.6, w: 1.8, d: 2.6, ry: 1.28 },
    { x: -23, z: -87.3, w: 1.8, d: 2.5, ry: 1.28 },
    { x: -20.3, z: -87.3, w: 1.7, d: 2.4, ry: 1.28 },
    { x: -16, z: -81.5, w: 2, d: 2.7, ry: 1.28 },
    { x: -15.4, z: -83.6, w: 2.1, d: 2.7, ry: 1.28 },
    { x: -14.7, z: -85.8, w: 2.1, d: 2.7, ry: 1.28 },
    { x: -28.9, z: -68.5, w: 1.9, d: 2.6, ry: 1.2 },
    { x: -26.4, z: -67.8, w: 2, d: 2.3, ry: 1.2 },
    { x: -27.1, z: -65.9, w: 1.7, d: 2.3, ry: 1.2 },
    { x: -24.8, z: -64.4, w: 1.9, d: 2.8, ry: 1.2 },
    { x: -21.5, z: -65.4, w: 1.9, d: 2.3, ry: 1.2 },
    { x: -22.2, z: -63.6, w: 1.7, d: 2.3, ry: 1.2 },
    { x: 66.1, z: -37, w: 2, d: 2.5, ry: 0.8 },
    { x: 64.6, z: -35.4, w: 2, d: 2.5, ry: 0.8 },
    { x: 65.2, z: -32.2, w: 1.7, d: 2.5, ry: 0.8 },
    { x: 70, z: -33.5, w: 1.8, d: 2.4, ry: 0.8 },
    { x: 68.6, z: -32, w: 2, d: 2.4, ry: 0.8 },
    { x: -11.3, z: -80.1, w: 1.8, d: 2.8, ry: 1.45 },
    { x: -11, z: -82.2, w: 2.1, d: 2.8, ry: 1.45 },
    { x: -8.3, z: -79.8, w: 1.9, d: 2.9, ry: 1.45 },
    { x: -7.8, z: -83.7, w: 2, d: 2.9, ry: 1.45 },
    { x: -45.8, z: -65.2, w: 2.1, d: 2.6, ry: 1.96 },
    { x: -43.3, z: -66.6, w: 1.8, d: 2.8, ry: 1.96 },
    { x: -41.6, z: -69.6, w: 1.8, d: 2.3, ry: 1.96 },
    { x: -40.8, z: -67.6, w: 2.2, d: 2.3, ry: 1.96 },
    { x: -15.8, z: -63.5, w: 1.9, d: 2.6, ry: 1.47 },
    { x: -13, z: -63.5, w: 1.7, d: 2.7, ry: 1.47 },
    { x: -10.3, z: -62.7, w: 1.7, d: 2.5, ry: 1.47 },
    { x: -7.5, z: -62.7, w: 2, d: 2.7, ry: 1.47 },
    { x: 54, z: -65.1, w: 1.7, d: 2.2, ry: 1.21 },
    { x: 53.3, z: -63.3, w: 1.8, d: 2.2, ry: 1.21 },
    { x: 56.4, z: -64.1, w: 1.8, d: 2.5, ry: 1.21 },
    { x: 59.1, z: -63.5, w: 1.7, d: 2.7, ry: 1.21 },
    { x: -62.6, z: -66.8, w: 1.8, d: 2.2, ry: 1.63 },
    { x: -62.5, z: -64.9, w: 1.7, d: 2.2, ry: 1.63 },
    { x: -62.3, z: -62.9, w: 1.9, d: 2.2, ry: 1.63 },
    { x: -53.9, z: -63.7, w: 1.9, d: 2.4, ry: 1.63 },
    { x: -51.3, z: -63.4, w: 1.8, d: 2.4, ry: 1.63 },
    { x: 74.4, z: -78.6, w: 1.9, d: 2.6, ry: 1.02 },
    { x: 75.6, z: -80.5, w: 2.2, d: 2.6, ry: 1.02 },
    { x: 76.9, z: -77.1, w: 2.1, d: 2.8, ry: 1.02 },
    { x: 78, z: -79, w: 2, d: 2.8, ry: 1.02 },
    { x: 79.1, z: -75, w: 1.8, d: 2.9, ry: 1.02 },
    { x: 80.2, z: -76.7, w: 1.8, d: 2.9, ry: 1.02 },
    { x: 81.8, z: -73.6, w: 2, d: 2.7, ry: 1.02 },
    { x: 82.9, z: -75.4, w: 1.9, d: 2.7, ry: 1.02 },
    { x: -72.7, z: -84.9, w: 2.1, d: 2.5, ry: 1.19 },
    { x: -71.9, z: -86.9, w: 1.8, d: 2.5, ry: 1.19 },
    { x: -68.7, z: -87.4, w: 1.7, d: 2.8, ry: 1.19 },
    { x: -65.9, z: -86.6, w: 1.8, d: 2.7, ry: 1.19 },
    { x: -63.6, z: -85.3, w: 1.8, d: 2.2, ry: 1.19 },
    { x: 29.7, z: -88.8, w: 2.1, d: 2.2, ry: 1.65 },
    { x: 32.4, z: -88.7, w: 1.7, d: 2.9, ry: 1.65 },
    { x: 35.3, z: -89, w: 1.8, d: 2.6, ry: 1.65 },
    { x: 38.1, z: -87.3, w: 1.9, d: 2.4, ry: 1.65 },
    { x: 72.1, z: -57.9, w: 2.1, d: 2.9, ry: -0.89 },
    { x: 70, z: -56, w: 1.8, d: 2.5, ry: -0.89 },
    { x: 69.1, z: -52.6, w: 1.9, d: 2.9, ry: -0.89 },
    { x: 67.7, z: -54.3, w: 2.1, d: 2.9, ry: -0.89 },
  ] as readonly TurnedBox[],
  /** Fenced vegetable plots (the fence is their edge). */
  plots: [
    { x: 34.7, z: -64.7, w: 2, d: 2.4, ry: 2.9 },
    { x: 39.7, z: -70.8, w: 2.1, d: 2, ry: 2.84 },
    { x: 55.1, z: -83.7, w: 2.4, d: 2.4, ry: -1.79 },
    { x: -53.4, z: -84.3, w: 2, d: 2, ry: 0.44 },
    { x: 53.6, z: -88.1, w: 2.1, d: 2, ry: -1.93 },
  ] as readonly TurnedBox[],
  stacks: [
    { x: 30.4, z: -63.5, r: 0.5 },
    { x: 49.8, z: -88.1, r: 0.5 },
    { x: 45.4, z: -63.7, r: 0.5 },
    { x: 51.1, z: -80.4, r: 0.5 },
    { x: -61.6, z: -89.2, r: 0.5 },
  ] as readonly Disc[],
  bamboo: [
    { x: 22.7, z: -70.7, r: 0.55 },
    { x: 9.4, z: -68.1, r: 0.55 },
    { x: -28.6, z: -83.3, r: 0.55 },
    { x: 67.1, z: -84.8, r: 0.55 },
    { x: 94.8, z: -53.5, r: 0.55 },
    { x: 88.3, z: -47, r: 0.55 },
    { x: -41.2, z: -89.4, r: 0.55 },
  ] as readonly Disc[],
  bushes: [
    { x: -54.8, z: -88.4, r: 0.73, f: 4 },
    { x: -42, z: -86.1, r: 0.67, f: 2 },
    { x: -47.4, z: -88.7, r: 0.74, f: 1 },
    { x: -41.7, z: -87.5, r: 0.52, f: 0 },
    { x: -32.7, z: -88.9, r: 0.65, f: 0 },
    { x: -23.9, z: -84.4, r: 0.66, f: 3 },
    { x: -24.2, z: -83, r: 0.66, f: 1 },
    { x: -19.1, z: -83.5, r: 0.75, f: 1 },
    { x: 14.8, z: -69.9, r: 0.75, f: 3 },
    { x: 4.3, z: -63.4, r: 0.67, f: 0 },
    { x: 9.9, z: -65, r: 0.56, f: 4 },
    { x: 37.6, z: -69.3, r: 0.48, f: 0 },
    { x: 32.1, z: -70.5, r: 0.64, f: 0 },
    { x: 51.6, z: -64.6, r: 0.67, f: 0 },
    { x: 45.3, z: -67.6, r: 0.55, f: 2 },
    { x: 25.1, z: -65.5, r: 0.57, f: 3 },
    { x: 44, z: -65.7, r: 0.59, f: 2 },
    { x: 39.8, z: -67.7, r: 0.65, f: 0 },
    { x: 89.6, z: -47.4, r: 0.56, f: 2 },
    { x: 94.9, z: -45.4, r: 0.58, f: 3 },
    { x: 93.2, z: -55.3, r: 0.59, f: 0 },
    { x: -47.9, z: -73.5, r: 0.47, f: 3 },
    { x: -45.2, z: -68.6, r: 0.73, f: 0 },
    { x: -49.2, z: -72.7, r: 0.71, f: 3 },
    { x: -53.3, z: -66.5, r: 0.64, f: 4 },
    { x: -54.6, z: -72, r: 0.46, f: 4 },
    { x: -54.7, z: -66.4, r: 0.55, f: 0 },
    { x: 67.2, z: -80.4, r: 0.49, f: 2 },
    { x: 51.7, z: -85.4, r: 0.51, f: 2 },
    { x: 50.4, z: -85.9, r: 0.72, f: 4 },
    { x: 50.3, z: -81.2, r: 0.48, f: 2 },
    { x: -70.5, z: -79.8, r: 0.46, f: 2 },
    { x: -71.9, z: -74.1, r: 0.45, f: 4 },
    { x: -71, z: -73.2, r: 0.6, f: 3 },
    { x: -68.4, z: -72.8, r: 0.7, f: 0 },
    { x: -66.7, z: -78.7, r: 0.69, f: 0 },
    { x: -67.2, z: -71.8, r: 0.58, f: 0 },
    { x: -64.1, z: -71.6, r: 0.69, f: 4 },
    { x: -63, z: -77.7, r: 0.47, f: 1 },
    { x: -60.2, z: -77.4, r: 0.74, f: 4 },
    { x: -56.3, z: -76.9, r: 0.41, f: 0 },
    { x: -55, z: -77.3, r: 0.49, f: 3 },
    { x: -52.2, z: -71.9, r: 0.51, f: 0 },
    { x: -53.8, z: -77.9, r: 0.65, f: 2 },
    { x: -50.6, z: -72.3, r: 0.51, f: 4 },
    { x: -52.6, z: -78.1, r: 0.41, f: 2 },
    { x: -51.1, z: -78.1, r: 0.42, f: 1 },
    { x: -45.8, z: -81, r: 0.53, f: 3 },
    { x: -44.1, z: -80.8, r: 0.42, f: 2 },
    { x: -41.4, z: -75.8, r: 0.48, f: 4 },
    { x: -39.3, z: -76.3, r: 0.61, f: 0 },
    { x: -34.7, z: -76.3, r: 0.47, f: 2 },
    { x: -31.4, z: -81.8, r: 0.59, f: 0 },
    { x: -29.9, z: -81.2, r: 0.44, f: 4 },
    { x: -30.3, z: -74.6, r: 0.71, f: 4 },
    { x: -21.9, z: -72.3, r: 0.5, f: 3 },
    { x: -20.2, z: -77.5, r: 0.56, f: 2 },
    { x: -20.4, z: -71.6, r: 0.57, f: 3 },
    { x: -18.9, z: -70.8, r: 0.66, f: 1 },
    { x: -17.3, z: -70.5, r: 0.5, f: 3 },
    { x: -15.6, z: -70.7, r: 0.59, f: 2 },
    { x: -14.1, z: -70, r: 0.45, f: 1 },
    { x: -13.1, z: -75.8, r: 0.66, f: 0 },
    { x: -11.7, z: -76.1, r: 0.41, f: 2 },
    { x: -11.1, z: -70.1, r: 0.49, f: 3 },
    { x: -8.4, z: -69.5, r: 0.61, f: 3 },
    { x: -8.3, z: -75.5, r: 0.64, f: 4 },
    { x: -6.1, z: -69.8, r: 0.49, f: 4 },
    { x: -5, z: -75.3, r: 0.45, f: 4 },
    { x: -3.8, z: -69.8, r: 0.58, f: 3 },
    { x: -3.7, z: -75.1, r: 0.45, f: 4 },
    { x: 10.7, z: -70.5, r: 0.71, f: 3 },
    { x: 12.1, z: -71.2, r: 0.47, f: 3 },
    { x: 10.5, z: -76.7, r: 0.55, f: 1 },
    { x: 13.2, z: -77.4, r: 0.5, f: 1 },
    { x: 19.2, z: -73.9, r: 0.45, f: 2 },
    { x: 17.1, z: -78.9, r: 0.57, f: 0 },
    { x: 18.5, z: -79.6, r: 0.4, f: 2 },
    { x: 19.9, z: -80.5, r: 0.72, f: 2 },
    { x: 21.4, z: -81.2, r: 0.67, f: 2 },
    { x: 23.1, z: -81.5, r: 0.67, f: 1 },
    { x: 24.9, z: -81.3, r: 0.51, f: 3 },
    { x: 26.5, z: -81.7, r: 0.49, f: 2 },
    { x: 28.9, z: -76.3, r: 0.44, f: 4 },
    { x: 30.4, z: -76.1, r: 0.58, f: 1 },
    { x: 31.3, z: -82.9, r: 0.62, f: 4 },
    { x: 34.2, z: -82.5, r: 0.46, f: 3 },
    { x: 35.4, z: -83.1, r: 0.57, f: 2 },
    { x: 41.9, z: -82.5, r: 0.46, f: 1 },
    { x: 42.6, z: -77, r: 0.47, f: 3 },
    { x: 43.8, z: -76.5, r: 0.54, f: 2 },
    { x: 45, z: -76, r: 0.47, f: 3 },
    { x: 47.9, z: -81.2, r: 0.53, f: 2 },
    { x: 47.2, z: -74.8, r: 0.72, f: 0 },
    { x: 49.7, z: -74.4, r: 0.69, f: 2 },
    { x: 52.1, z: -73.1, r: 0.61, f: 2 },
    { x: 55.8, z: -71, r: 0.65, f: 0 },
    { x: 58.7, z: -69.9, r: 0.55, f: 4 },
    { x: 60.2, z: -69.5, r: 0.61, f: 1 },
    { x: 62, z: -74.4, r: 0.44, f: 1 },
    { x: 61.6, z: -68.6, r: 0.4, f: 3 },
    { x: 63.4, z: -74.3, r: 0.54, f: 4 },
    { x: 63.3, z: -67.9, r: 0.73, f: 2 },
    { x: 65.1, z: -67.8, r: 0.69, f: 3 },
    { x: 66.7, z: -67.9, r: 0.65, f: 2 },
    { x: 67.3, z: -73.3, r: 0.42, f: 2 },
    { x: 68.9, z: -73.5, r: 0.68, f: 2 },
    { x: 70.8, z: -67.5, r: 0.65, f: 2 },
    { x: 72, z: -66.8, r: 0.44, f: 4 },
    { x: 73.7, z: -72.6, r: 0.64, f: 3 },
    { x: 75.2, z: -71.6, r: 0.43, f: 4 },
    { x: 82.8, z: -63.4, r: 0.41, f: 3 },
    { x: 83.2, z: -62.1, r: 0.51, f: 3 },
    { x: 83.5, z: -59.4, r: 0.43, f: 1 },
    { x: 83.6, z: -58, r: 0.54, f: 4 },
    { x: 83.9, z: -56.7, r: 0.62, f: 4 },
    { x: 77.8, z: -56.4, r: 0.54, f: 4 },
    { x: 83.7, z: -55.5, r: 0.47, f: 4 },
    { x: 83.1, z: -54.3, r: 0.6, f: 4 },
    { x: 82.6, z: -53.2, r: 0.49, f: 2 },
    { x: 82, z: -52, r: 0.47, f: 4 },
    { x: 76.4, z: -53.7, r: 0.5, f: 4 },
    { x: 81, z: -49.1, r: 0.67, f: 3 },
    { x: 76.2, z: -52.4, r: 0.45, f: 3 },
    { x: 79.8, z: -48.5, r: 0.41, f: 0 },
    { x: 74.9, z: -52.5, r: 0.58, f: 2 },
    { x: 77.9, z: -47.3, r: 0.46, f: 1 },
    { x: 73.8, z: -51.1, r: 0.4, f: 1 },
    { x: 77.2, z: -46.3, r: 0.43, f: 0 },
    { x: 72.2, z: -49.5, r: 0.42, f: 2 },
    { x: 75.4, z: -45, r: 0.63, f: 2 },
    { x: 75.1, z: -43.7, r: 0.43, f: 3 },
    { x: 72.5, z: -37.8, r: 0.49, f: 4 },
    { x: 76.8, z: -41.4, r: 0.4, f: 1 },
    { x: 75, z: -35.8, r: 0.46, f: 4 },
    { x: 77.2, z: -35.2, r: 0.42, f: 3 },
    { x: 78.3, z: -35.8, r: 0.44, f: 3 },
    { x: 83.7, z: -35.3, r: 0.55, f: 4 },
    { x: 84.6, z: -41.1, r: 0.51, f: 1 },
    { x: 85, z: -36, r: 0.51, f: 0 },
    { x: 87.3, z: -36, r: 0.41, f: 4 },
    { x: 89.1, z: -36.3, r: 0.68, f: 0 },
    { x: 92.5, z: -41, r: 0.6, f: 4 },
    { x: 94.1, z: -40, r: 0.41, f: 2 },
    { x: 93.6, z: -33, r: 0.56, f: 0 },
    { x: -69.4, z: -81, r: 0.69, f: 0 },
    { x: -66.7, z: -84.2, r: 0.65, f: 3 },
    { x: -61.5, z: -83.2, r: 0.63, f: 2 },
    { x: -59.8, z: -78.9, r: 0.47, f: 2 },
    { x: -53.9, z: -79.4, r: 0.6, f: 0 },
    { x: -51.6, z: -80.6, r: 0.42, f: 2 },
    { x: -49.6, z: -84.5, r: 0.55, f: 0 },
    { x: -43.4, z: -81.7, r: 0.42, f: 0 },
    { x: -40, z: -85.3, r: 0.41, f: 0 },
    { x: -14, z: -79.9, r: 0.43, f: 2 },
    { x: -10.5, z: -75.3, r: 0.54, f: 4 },
    { x: -2.7, z: -79.4, r: 0.51, f: 0 },
    { x: 8.4, z: -78.8, r: 0.56, f: 0 },
    { x: 7.9, z: -82.9, r: 0.67, f: 3 },
    { x: 10.5, z: -79.4, r: 0.68, f: 2 },
    { x: 10.3, z: -83, r: 0.41, f: 3 },
    { x: 25.6, z: -86.5, r: 0.55, f: 1 },
    { x: 29.3, z: -82.6, r: 0.51, f: 4 },
    { x: 40.4, z: -82.7, r: 0.55, f: 1 },
    { x: 46.1, z: -85.3, r: 0.69, f: 2 },
    { x: 66.8, z: -74.3, r: 0.48, f: 2 },
    { x: 68.7, z: -77.7, r: 0.68, f: 3 },
    { x: 70.2, z: -77.3, r: 0.57, f: 1 },
    { x: 83.4, z: -70.5, r: 0.55, f: 4 },
    { x: 84.9, z: -68.5, r: 0.51, f: 1 },
    { x: 85.8, z: -67.2, r: 0.66, f: 0 },
    { x: 86.6, z: -65.8, r: 0.47, f: 3 },
    { x: 88.7, z: -57.9, r: 0.43, f: 3 },
    { x: 82.3, z: -48.5, r: 0.49, f: 1 },
    { x: 80.8, z: -46.4, r: 0.45, f: 0 },
    { x: 78.6, z: -45.3, r: 0.52, f: 2 },
    { x: 76.7, z: -44.8, r: 0.41, f: 2 },
    { x: 84.6, z: -45, r: 0.45, f: 1 },
    { x: -74.2, z: -73, r: 0.6, f: 1 },
    { x: -72.9, z: -72.5, r: 0.6, f: 1 },
    { x: -68.9, z: -67.9, r: 0.56, f: 3 },
    { x: -67.3, z: -68, r: 0.53, f: 1 },
    { x: -65.9, z: -71.7, r: 0.47, f: 0 },
    { x: -40.1, z: -72.4, r: 0.43, f: 1 },
    { x: -32, z: -70.3, r: 0.6, f: 1 },
    { x: -16.7, z: -65.7, r: 0.54, f: 2 },
    { x: -7.5, z: -67.7, r: 0.51, f: 4 },
    { x: -3.6, z: -68.2, r: 0.53, f: 2 },
    { x: 26.4, z: -76, r: 0.53, f: 0 },
    { x: 50.8, z: -71.9, r: 0.47, f: 3 },
    { x: 56.7, z: -69.2, r: 0.61, f: 3 },
    { x: 67.2, z: -63.5, r: 0.54, f: 0 },
    { x: 73.6, z: -62.9, r: 0.69, f: 0 },
    { x: 77.4, z: -54.5, r: 0.56, f: 3 },
    { x: 73.6, z: -56.1, r: 0.4, f: 4 },
    { x: 72.8, z: -55, r: 0.49, f: 1 },
    { x: 71.2, z: -54, r: 0.57, f: 1 },
    { x: 67.7, z: -49.7, r: 0.64, f: 0 },
    { x: 67.4, z: -48.1, r: 0.62, f: 0 },
    { x: 67.1, z: -46.4, r: 0.49, f: 1 },
    { x: 66.5, z: -44.9, r: 0.48, f: 0 },
    { x: 85.3, z: -33.6, r: 0.65, f: 2 },
    { x: 86.9, z: -33.4, r: 0.4, f: 0 },
    { x: 88.7, z: -33.9, r: 0.49, f: 1 },
    { x: -43.3, z: -63.6, r: 0.56, f: 1 },
    { x: 16, z: -66.4, r: 0.77, f: 0 },
    { x: 32.4, z: -62.5, r: 0.82, f: 1 },
    { x: 84.5, z: -53.5, r: 0.72, f: 3 },
    { x: 15, z: -72.1, r: 0.58, f: 2 },
    { x: 91.6, z: -56.3, r: 0.83, f: 1 },
    { x: -49.6, z: -70.3, r: 0.59, f: 4 },
    { x: 56.8, z: -81.1, r: 0.76, f: 1 },
    { x: 85.8, z: -44.7, r: 0.49, f: 4 },
    { x: 48, z: -86, r: 0.7, f: 0 },
    { x: 87.6, z: -45.4, r: 0.72, f: 3 },
    { x: -49.7, z: -87.9, r: 0.65, f: 1 },
    { x: 11.5, z: -65.7, r: 0.8, f: 3 },
    { x: -27.5, z: -80.6, r: 0.56, f: 4 },
    { x: -29.4, z: -82.3, r: 0.48, f: 0 },
    { x: 66.7, z: -87.3, r: 0.45, f: 0 },
    { x: 32.9, z: -66.4, r: 0.48, f: 2 },
    { x: 92.1, z: -48.7, r: 0.59, f: 4 },
    { x: 42.3, z: -75.7, r: 0.66, f: 2 },
    { x: 31, z: -65, r: 0.53, f: 3 },
    { x: 58.4, z: -81.8, r: 0.47, f: 2 },
    { x: -37, z: -89, r: 0.46, f: 0 },
    { x: 23.9, z: -69.9, r: 0.54, f: 3 },
    { x: -37.6, z: -84.9, r: 0.68, f: 2 },
    { x: 41.4, z: -64.6, r: 0.54, f: 4 },
    { x: 57.5, z: -88.8, r: 0.79, f: 1 },
    { x: 67.5, z: -88.6, r: 0.47, f: 2 },
    { x: 28.2, z: -64.3, r: 0.76, f: 0 },
    { x: -39.2, z: -70.9, r: 0.73, f: 2 },
    { x: -36.5, z: -70.6, r: 0.82, f: 4 },
    { x: 12.5, z: -62.7, r: 0.83, f: 0 },
    { x: 15.3, z: -63.1, r: 0.75, f: 4 },
    { x: -30.2, z: -89.2, r: 0.78, f: 3 },
    { x: 38.3, z: -62.1, r: 0.55, f: 4 },
    { x: 44.8, z: -86.4, r: 0.76, f: 4 },
    { x: 63.8, z: -85.5, r: 0.84, f: 3 },
    { x: -52.9, z: -88.8, r: 0.82, f: 0 },
    { x: 30.8, z: -71, r: 0.49, f: 2 },
    { x: 72, z: -85.7, r: 0.62, f: 0 },
    { x: 91.5, z: -63.1, r: 0.49, f: 0 },
    { x: 88.2, z: -63.2, r: 0.82, f: 1 },
    { x: 73.1, z: -87, r: 0.5, f: 3 },
    { x: 11.2, z: -63.8, r: 0.68, f: 0 },
    { x: -26.2, z: -83.8, r: 0.54, f: 1 },
    { x: 47, z: -63.4, r: 0.57, f: 4 },
    { x: 39.7, z: -65.1, r: 0.49, f: 3 },
    { x: -35.9, z: -85.8, r: 0.5, f: 0 },
    { x: -50.3, z: -66.7, r: 0.79, f: 1 },
    { x: 55.9, z: -88, r: 0.68, f: 4 },
    { x: 35, z: -67.2, r: 0.52, f: 3 },
    { x: -48.6, z: -64, r: 0.74, f: 0 },
    { x: -51.1, z: -89.1, r: 0.52, f: 1 },
    { x: 14, z: -66.3, r: 0.64, f: 3 },
    { x: 46.3, z: -69.7, r: 0.63, f: 1 },
    { x: 94.3, z: -62.5, r: 0.52, f: 1 },
    { x: -2.8, z: -62.9, r: 0.55, f: 4 },
    { x: 26.3, z: -64, r: 0.51, f: 1 },
    { x: 63.5, z: -88.3, r: 0.58, f: 4 },
    { x: 22.6, z: -62.1, r: 0.57, f: 1 },
    { x: -51.9, z: -70, r: 0.52, f: 2 },
    { x: -14.6, z: -88.1, r: 0.71, f: 4 },
    { x: 12.6, z: -69.2, r: 0.72, f: 2 },
    { x: 60.3, z: -86.8, r: 0.52, f: 4 },
    { x: 86.1, z: -62.7, r: 0.57, f: 3 },
    { x: 53, z: -80.4, r: 0.53, f: 1 },
    { x: 43.5, z: -63.8, r: 0.54, f: 3 },
    { x: 69.7, z: -88.8, r: 0.45, f: 4 },
    { x: 59.4, z: -89.3, r: 0.85, f: 4 },
    { x: 64.9, z: -86.8, r: 0.52, f: 1 },
    { x: 71.4, z: -78.5, r: 0.77, f: 1 },
    { x: 38, z: -67.9, r: 0.57, f: 3 },
    { x: 94.2, z: -48.1, r: 0.57, f: 4 },
    { x: -17.6, z: -76.9, r: 0.6, f: 1 },
    { x: 36.8, z: -63.2, r: 0.66, f: 0 },
    { x: 23.7, z: -64.8, r: 0.58, f: 1 },
    { x: 88.5, z: -48.6, r: 0.56, f: 0 },
    { x: -47.1, z: -81.4, r: 0.56, f: 1 },
    { x: 59.5, z: -81, r: 0.62, f: 3 },
    { x: -25.7, z: -85.1, r: 0.58, f: 1 },
    { x: -64.9, z: -78.4, r: 0.82, f: 3 },
    { x: -16.3, z: -76.3, r: 0.49, f: 4 },
    { x: 57.7, z: -83.2, r: 0.55, f: 0 },
    { x: 68.7, z: -80.5, r: 0.66, f: 3 },
    { x: -40.2, z: -88.2, r: 0.74, f: 4 },
    { x: -63.2, z: -88.1, r: 0.53, f: 1 },
    { x: -37.1, z: -65.6, r: 0.47, f: 3 },
    { x: -51, z: -85.3, r: 0.51, f: 3 },
    { x: -28, z: -82, r: 0.46, f: 0 },
    { x: 94.7, z: -55.6, r: 0.47, f: 4 },
    { x: 69.8, z: -86, r: 0.68, f: 0 },
  ] as readonly VillageBush[],
  palms: [
    { x: 32.2, z: -68, r: 0.3, s: 1.1 },
    { x: -24.8, z: -73.3, r: 0.3, s: 0.98 },
    { x: 10.6, z: -61.9, r: 0.3, s: 0.99 },
    { x: 29.1, z: -72.2, r: 0.3, s: 1.19 },
    { x: 21.9, z: -66.8, r: 0.3, s: 1.19 },
    { x: -26, z: -81.7, r: 0.3, s: 1.04 },
    { x: 92.2, z: -31.4, r: 0.3, s: 1 },
    { x: 34, z: -67.6, r: 0.3, s: 1.15 },
    { x: 39.4, z: -63.5, r: 0.3, s: 1.04 },
    { x: 58.1, z: -80.8, r: 0.3, s: 0.97 },
    { x: -34.7, z: -86.6, r: 0.3, s: 0.91 },
    { x: -35.2, z: -88.3, r: 0.3, s: 1 },
    { x: 49.5, z: -62.6, r: 0.3, s: 1 },
    { x: 31.2, z: -72.8, r: 0.3, s: 1.16 },
    { x: -27.5, z: -85.3, r: 0.3, s: 0.92 },
    { x: -18.8, z: -80.7, r: 0.3, s: 1.08 },
    { x: 64.9, z: -84.6, r: 0.3, s: 1.03 },
    { x: 42.9, z: -62.7, r: 0.3, s: 0.97 },
    { x: 31.7, z: -66.2, r: 0.3, s: 1.01 },
    { x: -28.5, z: -88.6, r: 0.3, s: 1.09 },
    { x: 3.2, z: -75.2, r: 0.3, s: 1.07 },
    { x: 16.2, z: -64.5, r: 0.3, s: 1.05 },
  ] as readonly VillagePalm[],
  /**
   * The water wheel on the south bank by the west hamlet: its frame on the bank is the obstacle; the wheel turns in the
   * stream's plane (along x) `side` × 1.3 from it (along z), dipping into the water.
   */
  wheel: { x: -33.0, z: -76.4, r: 0.45, side: -1 },
  /** The jetty from the valley's north bank into the water (along z); the boat is moored beside it (its length along x). */
  jetty: { x: 86.4, z: -40.3, w: 0.9, d: 2.8 } as Box,
  boat: { x: 88.4, z: -38.9, len: 2.4 },
  trees: [
    { x: 94, z: -50.7, kind: 'tree', s: 0.95 },
    { x: 13.3, z: -64.6, kind: 'tree', s: 1.16 },
    { x: 70.9, z: -80.8, kind: 'cherry', s: 1.04 },
    { x: 68.3, z: -87.4, kind: 'tree', s: 0.99 },
    { x: 45.4, z: -88.5, kind: 'pine', s: 0.98 },
    { x: -48.7, z: -67.2, kind: 'tree', s: 1.18 },
    { x: 62.2, z: -87.2, kind: 'tree', s: 0.99 },
    { x: 91.4, z: -59.1, kind: 'cherry', s: 1.13 },
    { x: -38.7, z: -87.4, kind: 'tree', s: 0.96 },
    { x: -40.3, z: -81.6, kind: 'pine', s: 1.22 },
    { x: 94.3, z: -58.3, kind: 'tree', s: 1.21 },
    { x: 25.6, z: -62.4, kind: 'tree', s: 1.02 },
    { x: 38, z: -65.5, kind: 'cherry', s: 1.17 },
    { x: 56.3, z: -86.5, kind: 'tree', s: 1.09 },
    { x: -51.9, z: -87.3, kind: 'pine', s: 1.09 },
    { x: -50.7, z: -68.9, kind: 'tree', s: 0.95 },
    { x: 87.1, z: -49.5, kind: 'tree', s: 1.01 },
    { x: 12.9, z: -67.6, kind: 'cherry', s: 1.05 },
    { x: 65.2, z: -88.8, kind: 'tree', s: 1.07 },
    { x: 70, z: -84.5, kind: 'pine', s: 1.22 },
    { x: 43.1, z: -86.3, kind: 'tree', s: 1.09 },
    { x: -64.4, z: -88.7, kind: 'tree', s: 1.13 },
    { x: -57.1, z: -79.3, kind: 'cherry', s: 0.96 },
    { x: 58.9, z: -87.1, kind: 'tree', s: 0.98 },
    { x: -17.5, z: -88.6, kind: 'pine', s: 1.16 },
    { x: -59.6, z: -67.1, kind: 'tree', s: 1.18 },
  ] as readonly TreePlan[],
  /** Trails along both banks to the bridges (1 wide), the lane's north path (1.4), footpaths to the doors (0.6). */
  trails: [
    {
      w: 1.3,
      pts: [
        [-69.6, -83.6],
        [-68.6, -83.1],
        [-67.3, -82.6],
        [-65.5, -81.9],
        [-63.5, -81.3],
        [-61.3, -80.9],
        [-59.1, -80.8],
        [-56.9, -81],
        [-54.5, -81.5],
        [-52, -82.2],
        [-49.3, -82.8],
        [-46.4, -83.3],
        [-43.3, -83.4],
        [-40.2, -83.3],
        [-37.2, -83],
        [-34.2, -82.4],
      ],
    },
    {
      w: 1.3,
      pts: [
        [-25.5, -80.4],
        [-22.6, -79.7],
        [-19.7, -79.1],
        [-16.9, -78.5],
        [-14.3, -78],
        [-11.8, -77.6],
        [-9.4, -77.3],
        [-7.1, -77.2],
        [-4.7, -77.3],
        [-2.4, -77.6],
        [-0.1, -78],
        [2.1, -78.6],
        [4.2, -79.3],
        [6.3, -80],
        [8.5, -80.8],
        [10.7, -81.4],
        [13.3, -82.1],
        [16.1, -82.7],
        [19.3, -83.3],
        [22.6, -83.8],
        [25.9, -84.3],
        [29.1, -84.7],
        [32.2, -84.9],
        [35.2, -85.1],
        [38.1, -84.9],
        [40.9, -84.5],
        [43.8, -83.7],
        [46.6, -82.6],
      ],
    },
    {
      w: 1.3,
      pts: [
        [57.4, -77.6],
        [60, -76.9],
        [62.6, -76.5],
        [65.4, -76.2],
        [68.3, -75.9],
        [71.4, -75.3],
        [74.7, -74.2],
        [77.9, -72.5],
        [80.7, -70.2],
        [83.2, -67.5],
        [85, -64.4],
      ],
    },
    {
      w: 1.3,
      pts: [
        [86.8, -58],
        [86.7, -54.7],
        [86, -51.6],
        [84.8, -48.7],
        [83.2, -46.3],
        [81.5, -44.5],
        [80, -43.5],
        [78.9, -43.2],
        [78.1, -43.2],
        [77.7, -43.3],
        [77.5, -43.3],
        [77.3, -43.2],
        [77.2, -43],
        [77.3, -42.8],
        [77.6, -42.6],
        [78.1, -42.6],
        [78.7, -42.6],
        [79.5, -42.6],
        [80.5, -42.7],
        [81.4, -42.7],
        [82.3, -42.7],
        [83.2, -42.8],
        [84.1, -42.8],
        [84.8, -42.9],
        [85.7, -43],
        [87, -43.1],
        [88.6, -43],
        [90.4, -42.6],
      ],
    },
    {
      w: 1.3,
      pts: [
        [-74.7, -71.1],
        [-73.3, -70.7],
        [-71.4, -70.3],
        [-68.8, -69.9],
        [-65.8, -69.7],
        [-62.5, -69.9],
        [-59.2, -70.4],
      ],
    },
    {
      w: 1.3,
      pts: [
        [-44, -74.2],
        [-41.6, -74.3],
        [-39.2, -74.2],
        [-37.1, -73.9],
        [-35, -73.4],
        [-32.9, -72.8],
        [-30.6, -72.1],
        [-28.1, -71.3],
        [-25.4, -70.4],
        [-22.5, -69.4],
        [-19.5, -68.4],
        [-16.3, -67.5],
        [-13.3, -66.8],
        [-10.4, -66.3],
        [-7.6, -66.1],
        [-5, -66],
        [-2.5, -66.2],
        [0.1, -66.7],
        [2.7, -67.3],
        [5.4, -68.1],
        [8.1, -69.1],
      ],
    },
    {
      w: 1.3,
      pts: [
        [22.1, -73.8],
        [24.9, -74.2],
        [27.7, -74.3],
        [30.5, -74.3],
        [33.1, -74.3],
        [35.6, -74.2],
        [37.9, -74.2],
        [40.1, -74],
        [42.2, -73.7],
        [44.3, -73.1],
        [46.3, -72.2],
        [48.5, -71.1],
        [50.8, -69.8],
        [53.3, -68.4],
        [56.1, -67.2],
        [59.2, -66.3],
        [62.4, -65.8],
        [65.6, -65.5],
        [68.5, -65.5],
        [71.1, -65.4],
        [73.2, -65],
        [74.8, -64.2],
        [76, -63.1],
      ],
    },
    {
      w: 1.3,
      pts: [
        [76.9, -60],
        [76.7, -58.4],
        [76.3, -57],
        [75.7, -55.8],
        [74.9, -54.8],
        [73.9, -53.8],
        [72.6, -52.7],
        [71.2, -51.1],
        [69.8, -48.9],
        [68.8, -46.2],
        [68.4, -43.2],
        [68.9, -40.2],
        [70.1, -37.5],
        [72.1, -35.5],
        [74, -34.1],
        [75.8, -33.2],
        [77.4, -32.7],
        [78.7, -32.4],
        [79.7, -32.3],
        [80.5, -32.1],
        [81.4, -32],
        [82.3, -31.8],
        [83.2, -31.7],
        [84.1, -31.6],
        [85.3, -31.5],
        [86.6, -31.5],
        [87.5, -31.6],
        [88.1, -31.8],
        [88.7, -31.9],
        [89.1, -31.9],
        [89.4, -31.8],
        [89.9, -31.5],
        [90.9, -31.1],
      ],
    },
    {
      w: 1.3,
      pts: [
        [-37, -81.4],
        [-37, -82.9],
        [-37.2, -83],
      ],
    },
    {
      w: 1.3,
      pts: [
        [-37, -76.5],
        [-37, -75.1],
        [-37.1, -73.9],
      ],
    },
    {
      w: 1.3,
      pts: [
        [0, -70],
        [0, -68.6],
        [0.1, -66.7],
      ],
    },
    {
      w: 1.3,
      pts: [
        [38, -82.2],
        [38, -83.6],
        [38.1, -84.9],
      ],
    },
    {
      w: 1.3,
      pts: [
        [38, -77.3],
        [38, -75.9],
        [37.9, -74.2],
      ],
    },
    {
      w: 1.3,
      pts: [
        [81.4, -40.9],
        [81.4, -42.3],
        [81.4, -42.7],
      ],
    },
    {
      w: 1.3,
      pts: [
        [81.4, -36],
        [81.4, -34.6],
        [81.4, -32],
      ],
    },
    {
      w: 1.4,
      pts: [
        [0, -74.9],
        [0, -86],
      ],
    },
    {
      w: 0.8,
      pts: [
        [-56.6, -84.6],
        [-55.9, -81.2],
      ],
    },
    {
      w: 0.8,
      pts: [
        [-45.5, -85.1],
        [-45.4, -83.3],
      ],
    },
    {
      w: 0.8,
      pts: [
        [-33.3, -83.8],
        [-34.2, -82.4],
      ],
    },
    {
      w: 0.8,
      pts: [
        [-22.3, -80.7],
        [-22.5, -79.7],
      ],
    },
    {
      w: 0.8,
      pts: [
        [19.7, -71],
        [22.1, -73.8],
      ],
    },
    {
      w: 0.8,
      pts: [
        [6.5, -66.9],
        [6, -68.3],
      ],
    },
    {
      w: 0.8,
      pts: [
        [35.5, -73],
        [35.5, -74.2],
      ],
    },
    {
      w: 0.8,
      pts: [
        [49.8, -68.4],
        [50.6, -69.9],
      ],
    },
    {
      w: 0.8,
      pts: [
        [26.5, -70.2],
        [26.3, -74.3],
      ],
    },
    {
      w: 0.8,
      pts: [
        [42.9, -68.9],
        [44.7, -72.9],
      ],
    },
    {
      w: 0.8,
      pts: [
        [91.5, -43.4],
        [90.4, -42.6],
      ],
    },
    {
      w: 0.8,
      pts: [
        [87.8, -53.7],
        [86.5, -54],
      ],
    },
    {
      w: 0.8,
      pts: [
        [-44.7, -72.8],
        [-44, -74.2],
      ],
    },
    {
      w: 0.8,
      pts: [
        [-57.5, -68.7],
        [-59.2, -70.4],
      ],
    },
    {
      w: 0.8,
      pts: [
        [62.9, -78.8],
        [62.5, -76.5],
      ],
    },
    {
      w: 0.8,
      pts: [
        [48.2, -83.9],
        [46.6, -82.6],
      ],
    },
    {
      w: 0.8,
      pts: [
        [-48.9, -80.8],
        [-49.3, -82.8],
      ],
    },
    {
      w: 0.8,
      pts: [
        [-27.9, -73.1],
        [-28.4, -71.4],
      ],
    },
    {
      w: 0.8,
      pts: [
        [5.9, -77.1],
        [5, -79.6],
      ],
    },
    {
      w: 0.8,
      pts: [
        [33.5, -75.4],
        [33.4, -74.3],
      ],
    },
    {
      w: 0.8,
      pts: [
        [55.3, -79.4],
        [57.4, -77.6],
      ],
    },
    {
      w: 0.8,
      pts: [
        [90.9, -33.7],
        [89.7, -31.6],
      ],
    },
  ] as readonly VillageTrail[],
} as const;

/**
 * A turned box as obstacles: segments (each ≤ 0.8 wide, so its corners are rounded by ≤ 0.12) along its longer side, side
 * by side across it — the walk grid grows them by the chibi's radius like any segment.
 */
function turnedBlockers(r: TurnedBox): Blocker[] {
  const along = r.w >= r.d;
  const long = along ? r.w : r.d;
  const short = along ? r.d : r.w;
  const n = Math.max(1, Math.ceil(short / 0.8));
  const half = short / (2 * n);
  const out: Blocker[] = [];
  const at = (lx: number, lz: number): [number, number] => [
    r.x + lx * Math.cos(r.ry) + lz * Math.sin(r.ry),
    r.z - lx * Math.sin(r.ry) + lz * Math.cos(r.ry),
  ];
  for (let i = 0; i < n; i++) {
    const off = -short / 2 + half * (2 * i + 1);
    const u = Math.max(0, long / 2 - half);
    const [ax, az] = along ? at(-u, off) : at(off, -u);
    const [bx, bz] = along ? at(u, off) : at(off, u);
    out.push({ kind: 'seg', ax, az, bx, bz, half });
  }
  return out;
}

/**
 * The mountains' foot in the map (strips), the farm's lake (strips) and the village's obstacles (V26-107); the river is the
 * walk grid's (like the pond).
 */
function northBlockers(): Blocker[] {
  const out: Blocker[] = [];
  // the mountains' foot, as strips 0.4 deep from beyond the map's west edge to the ellipse
  const { x: cx, z: cz, rx, rz } = MOUNTAINS;
  for (let z = MAP.z0 - 5; z < cz + rz; z += 0.4) {
    const v = (z - cz) / rz;
    if (v * v >= 1) continue;
    out.push({
      kind: 'rect',
      x0: MAP.x0 - 5,
      x1: cx + rx * Math.sqrt(1 - v * v),
      z0: z,
      z1: z + 0.4,
    });
  }
  // (2026-12-10) the farm's lake, as strips 0.3 deep across its water (a little wider than drawn, like the river)
  for (let z = FARM_LAKE.z - FARM_LAKE.rz * 1.4; z < FARM_LAKE.z + FARM_LAKE.rz * 1.4; z += 0.3) {
    let x0 = Infinity;
    let x1 = -Infinity;
    for (let x = FARM_LAKE.x - FARM_LAKE.rx * 1.4; x <= FARM_LAKE.x + FARM_LAKE.rx * 1.4; x += 0.1)
      if (inFarmLake(x, z) || inFarmLake(x, z + 0.3)) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
      }
    if (x0 <= x1) out.push({ kind: 'rect', x0: x0 - 0.1, x1: x1 + 0.1, z0: z, z1: z + 0.3 });
  }
  // (V26-111) the lake's rocks
  for (const r of FARM_LAKE_ROCKS) out.push({ kind: 'disc', x: r.x, z: r.z, r: r.r });
  // the houses on their stone pads (V26-110; turned at odd angles, V26-109), the riverside huts with their decks, the
  // paddies and the plots
  for (const h of VILLAGE.houses) out.push(...turnedBlockers(villagePad(h)));
  for (const h of VILLAGE.huts) out.push(...turnedBlockers(hutWithDeck(h)));
  for (const p of [...VILLAGE.paddies, ...VILLAGE.plots]) out.push(...turnedBlockers(p));
  const j = VILLAGE.jetty;
  out.push({
    kind: 'rect',
    x0: j.x - j.w / 2,
    x1: j.x + j.w / 2,
    z0: j.z - j.d / 2,
    z1: j.z + j.d / 2,
  });
  for (const d of [
    ...VILLAGE.stacks,
    ...VILLAGE.bamboo,
    ...VILLAGE.bushes,
    ...VILLAGE.palms,
    VILLAGE.wheel,
  ])
    out.push({ kind: 'disc', x: d.x, z: d.z, r: d.r });
  return out;
}

/**
 * V26-73 (owner 2026-12-01): Nhà hàng is larger and L-shaped — two connected buildings: the main building across the
 * back of its blocks (the item's plan, its door left of the middle) and a wing coming forward along the east side
 * (`RESTAURANT_WING`, an obstacle of its forecourt); the dining terrace lies in the L's inner corner.
 */
const RESTAURANT_MAIN = landmark('conv1', 14.4, 7.0);
export const RESTAURANT_WING = {
  x: RESTAURANT_MAIN.x + RESTAURANT_MAIN.w / 2 - 2.2,
  z: RESTAURANT_MAIN.z + RESTAURANT_MAIN.d / 2 + 3.8,
  w: 4.4,
  d: 7.6,
} as const;

/**
 * V26-76 (owner 2026-12-01: «các hướng nhà phải hướng ngẫu nhiên hướng vào trung tâm của thành phố»): the landmarks no
 * longer all face south — each faces the town's centre (the park), one of the two ways that point to it, chosen once:
 * quarter turns of the front from south (0 S, 1 E, 2 N, 3 W). Their layouts are made facing south (`SOUTH_PLANS`) and
 * turned about their block's centre, so the building, its door, its forecourt and everything on it turn together.
 * V26-81 (owner 2026-12-01: «nên revert lại hướng về cùng 1 hướng ra ngoài màn hình như cũ để show được rõ nhất và đẹp
 * nhất kiến trúc»): withdrawn — every landmark faces south again, towards the viewer; the mechanism stays (all turns 0).
 */
export const LANDMARK_TURNS: Partial<Record<CityItemId, 0 | 1 | 2 | 3>> = {
  // V26-87 (owner 2026-12-02: «Render lại nhà hàng — Xoay mặt về phía trung tâm thành phố»): Nhà hàng faces east, to the park
  conv1: 1,
  conv2: 0,
  conv3: 0,
  conv4: 0,
  conv5: 0,
  conv6: 0,
  conv7: 0,
  community: 0,
  lucky: 0,
};
const TURN_ANGLES = [0, Math.PI / 2, Math.PI, -Math.PI / 2] as const;
/** The centre of the block a turned landmark stands on. */
const turnCentre = (id: CityItemId): { x: number; z: number } => {
  const r: Rect =
    id === 'community'
      ? COMMUNITY_BLOCK
      : id === 'lucky'
        ? LUCKY_BLOCK
        : TOPIC_BLOCKS[id as TopicBuildingId];
  return { x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2 };
};
/** (x, z) turned by `q` quarter turns about (cx, cz) — a south front turns to face east for q = 1. */
export function turnPoint(
  cx: number,
  cz: number,
  q: number,
  x: number,
  z: number,
): { x: number; z: number } {
  const a = TURN_ANGLES[((q % 4) + 4) % 4] ?? 0;
  const dx = x - cx;
  const dz = z - cz;
  const c = Math.round(Math.cos(a));
  const sn = Math.round(Math.sin(a));
  return { x: cx + dx * c + dz * sn, z: cz - dx * sn + dz * c };
}
const turnPlan = (p: ItemPlan, cx: number, cz: number, q: number): ItemPlan => {
  const c = turnPoint(cx, cz, q, p.x, p.z);
  return {
    x: c.x,
    z: c.z,
    w: q % 2 ? p.d : p.w,
    d: q % 2 ? p.w : p.d,
    door: turnPoint(cx, cz, q, p.door.x, p.door.z),
    ry: TURN_ANGLES[q] ?? 0,
  };
};

/** The landmarks' plans facing south, before their turn (the layouts of their forecourts are made from these). */
export const SOUTH_PLANS = {
  lucky: front((LUCKY_BLOCK.x0 + LUCKY_BLOCK.x1) / 2, LUCKY_BLOCK.z1, 5.6, 4.0),
  conv1: { ...RESTAURANT_MAIN, door: { x: RESTAURANT_MAIN.x - 2.5, z: RESTAURANT_MAIN.door.z } },
  conv2: landmark('conv2', 11.0, 7.0),
  conv3: landmark('conv3', 13.8, 7.6),
  conv4: landmark('conv4', 11.6, 7.0),
  conv5: landmark('conv5', 13.8, 7.2),
  conv6: { ...HOSPITAL, door: { x: HOSPITAL.x, z: HOSPITAL.z + HOSPITAL.d / 2 + 0.55 } },
  conv7: landmark('conv7', 13.4, 7.6),
  community: { ...COMMUNITY, door: { x: COMMUNITY.x, z: COMMUNITY.z + COMMUNITY.d / 2 + 0.55 } },
} satisfies Partial<Record<CityItemId, ItemPlan>>;
const turned = (id: keyof typeof SOUTH_PLANS): ItemPlan => {
  const q = LANDMARK_TURNS[id] ?? 0;
  if (!q) return SOUTH_PLANS[id];
  const c = turnCentre(id);
  return turnPlan(SOUTH_PLANS[id], c.x, c.z, q);
};

export const ITEM_PLANS: Record<CityItemId, ItemPlan> = {
  runner: back(10, 5, 9.15),
  quiz: front(4, -10, 4, 2.6),
  store: front(-6.35, -10, 3.2),
  soon1: back(4.2, 3.6),
  soon2: back(15.8, 3.8),
  soon3: front(16, -10, 4, 2.6),
  // V26-74 (owner 2026-12-01): the lucky number shop has a block of its own south-east of the park (`LUCKY_BLOCK`), a
  // larger red-and-gold building fronting street z = 20 with a lit sign and a lottery drum on its roof
  lucky: turned('lucky'),
  // 022 topic buildings, V26-57 sizes (REQ-22: the parts in front of the building — terrace, stalls, taxi, ambulance, ATM,
  // mailbox — stay inside the plan rect, which is the blocker and the pickable footprint); V26-69: spread over the town,
  // one block each — NW, N, NE, W, SW, SE, S of the park
  // V26-71: every topic building is a landmark on its own 2 × 2 blocks (the hospital first, V26-70)
  conv1: turned('conv1'),
  conv2: turned('conv2'),
  conv3: turned('conv3'),
  conv4: turned('conv4'),
  conv5: turned('conv5'),
  // V26-70: the hospital is a landmark on its own 2 × 2 blocks, the door point right in front of its entrance canopy
  conv6: turned('conv6'),
  conv7: turned('conv7'),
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
  // V26-69: the community house, its steps included; the door point on the forecourt right in front of the steps
  community: turned('community'),
  // V26-70: the dairy farm's barn, the door point on the yard right in front of its doors
  farm: { ...BARN, door: { x: BARN.x, z: BARN.z + BARN.d / 2 + 0.55 } },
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

/* ---------- V26-69: civic places — the community house's forecourt, public places instead of house blocks ---------- */

export type CivicKind =
  | 'community'
  | 'clock'
  | 'garden'
  | 'playground'
  | 'court'
  | 'busdepot'
  | 'parking'
  | 'library'
  | 'school'
  | 'fire'
  | 'police'
  | 'busstop'
  // V26-74: the lucky number shop's block (its building is the item)
  | 'lucky'
  // V26-70: the hospital's forecourt, the dairy farm of the east outskirts
  | 'hospital'
  | 'farm'
  // V26-71: the forecourts of the other topic landmarks
  | 'restaurant'
  | 'hotel'
  | 'market'
  | 'cafe'
  | 'transit'
  | 'bank';

/** A solid part of a civic place (a building, a vehicle, playground equipment): the walk keeps clear, the web draws it. */
export interface CivicBox {
  part: string;
  x: number;
  z: number;
  w: number;
  d: number;
}
export interface CivicDisc {
  part: string;
  x: number;
  z: number;
  r: number;
  /** Which way it faces (a cow), radians about y; drawing only. */
  ry?: number;
}

export interface CivicLayout {
  kind: CivicKind;
  /** The place's ground inside the sidewalks (a bus stop: its slot at the back of the sidewalk). */
  r: Rect;
  boxes: CivicBox[];
  discs: CivicDisc[];
  /** Low fences (playground, court, schoolyard). */
  fences: Segment[];
  /** Trees, flower beds, hedges and lamps / benches / planters — merged into `TOWN_DECOR` (drawn and avoided there). */
  trees: TreePlan[];
  beds: Disc[];
  hedges: Box[];
  furniture: Furniture[];
  /**
   * V26-76: a landmark's layout turned to face the town's centre — `local` is the same layout facing south (drawn in a
   * frame turned by `ry` about (cx, cz)); everything above is already turned (the walk and the town's decor use it).
   */
  turn?: { cx: number; cz: number; ry: number };
  local?: CivicLayout;
}

/** The ground of the block between streets x0 – x1 and z0 – z1, inside its sidewalks. */
const blockIn = (x0: number, z0: number, x1: number, z1: number): Rect => ({
  x0: x0 + STREET_HALF,
  x1: x1 - STREET_HALF,
  z0: z0 + STREET_HALF,
  z1: z1 - STREET_HALF,
});

/** Which block each civic place takes (owner 2026-12-01: parks, a playground, sports, buses, library, school, …). */
const CIVIC_BLOCKS: readonly { kind: CivicKind; r: Rect }[] = [
  { kind: 'community', r: blockIn(10, -10, 30, 10) },
  { kind: 'clock', r: blockIn(-20, -10, -10, 0) },
  // V26-71: the gardens, the library and the bus station moved off the topic landmarks' blocks
  { kind: 'garden', r: blockIn(-40, -42, -30, -32) },
  { kind: 'garden', r: blockIn(30, 30, 40, 40) },
  { kind: 'playground', r: blockIn(-10, 10, 0, 20) },
  { kind: 'court', r: blockIn(0, 10, 10, 20) },
  { kind: 'busdepot', r: blockIn(-10, 20, 0, 30) },
  { kind: 'parking', r: blockIn(-10, 30, 0, 40) },
  { kind: 'library', r: blockIn(10, -32, 20, -22) },
  { kind: 'school', r: blockIn(0, -32, 10, -22) },
  { kind: 'fire', r: blockIn(30, -10, 40, 0) },
  { kind: 'police', r: blockIn(-40, -10, -30, 0) },
  { kind: 'lucky', r: blockIn(LUCKY_BLOCK.x0, LUCKY_BLOCK.z0, LUCKY_BLOCK.x1, LUCKY_BLOCK.z1) },
  // V26-70: the hospital's forecourt (its building is the item conv6), the dairy farm (its barn is the item farm)
  ...(
    [
      ['conv1', 'restaurant'],
      ['conv2', 'hotel'],
      ['conv3', 'market'],
      ['conv4', 'cafe'],
      ['conv5', 'transit'],
      ['conv6', 'hospital'],
      ['conv7', 'bank'],
    ] as const
  ).map(([id, kind]) => {
    const t = TOPIC_BLOCKS[id];
    return { kind, r: blockIn(t.x0, t.z0, t.x1, t.z1) };
  }),
  { kind: 'farm', r: EAST_OUTSKIRTS },
];

/** Bus shelters at the back of a sidewalk (north side of street `street`, facing it), a stop sign at the kerb. */
export const BUS_STOPS: readonly { x: number; street: number }[] = [
  // V26-70 / V26-71: moved off the topic landmarks' blocks
  { x: -15, street: 10 },
  { x: -15, street: -10 },
  { x: 35, street: 10 },
  { x: -35, street: 30 },
];

/** A bench at (x, z) facing the direction (fx, fz). */
const benchAt = (x: number, z: number, fx: number, fz: number): Furniture => ({
  kind: 'bench',
  x,
  z,
  ry: Math.atan2(fx, fz),
  y: 0.075,
});
const lampAt = (x: number, z: number): Furniture => ({ kind: 'lamp', x, z, ry: 0, y: 0.075 });
/** A fence round `r` (inset `m`) with openings of width `gap` in the middle of the sides listed. */
const fenceRound = (
  r: Rect,
  m: number,
  gap: number,
  open: readonly ('n' | 's' | 'e' | 'w')[],
): Segment[] => {
  const x0 = r.x0 + m;
  const x1 = r.x1 - m;
  const z0 = r.z0 + m;
  const z1 = r.z1 - m;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const out: Segment[] = [];
  const side = (
    ax: number,
    az: number,
    bx: number,
    bz: number,
    o: boolean,
    mx: number,
    mz: number,
  ) => {
    if (!o) return void out.push({ ax, az, bx, bz });
    const along = ax === bx ? 'z' : 'x';
    if (along === 'x') {
      out.push({ ax, az, bx: mx - gap / 2, bz }, { ax: mx + gap / 2, az, bx, bz });
    } else {
      out.push({ ax, az, bx, bz: mz - gap / 2 }, { ax, az: mz + gap / 2, bx, bz });
    }
  };
  side(x0, z0, x1, z0, open.includes('n'), cx, z0);
  side(x0, z1, x1, z1, open.includes('s'), cx, z1);
  side(x0, z0, x0, z1, open.includes('w'), x0, cz);
  side(x1, z0, x1, z1, open.includes('e'), x1, cz);
  return out;
};

/**
 * V26-71: the forecourt of a topic landmark (its building is the item): pines beside the building, lamps, trees at the
 * street corners and, by topic, what stands in front of the place — the restaurant's dining terrace with umbrellas,
 * light bollards, two planters with olive trees and the menu board (V26-72: modern); the hotel's fountain, flags, waiting car and pool; the market's stalls
 * and trolleys; the café's terrace and bicycle rack; the transit hub's buses, shelter, taxi rank, metro entrance and
 * signpost; the bank's ATM, mailboxes, post van, clock post and flags. The axis from the street to the door stays clear
 * (except the hotel's fountain, walked round).
 */
function topicCourt(out: CivicLayout, kind: CivicKind): void {
  const { x0, x1, z0, z1 } = out.r;
  const cx = (x0 + x1) / 2;
  const id = (
    {
      restaurant: 'conv1',
      hotel: 'conv2',
      market: 'conv3',
      cafe: 'conv4',
      transit: 'conv5',
      bank: 'conv7',
    } as const
  )[kind as 'restaurant'];
  const plan = SOUTH_PLANS[id];
  const front = plan.z + plan.d / 2;
  out.trees.push(
    { x: x0 + 0.7, z: z1 - 0.7, kind: 'tree', s: 1.0 },
    { x: x1 - 0.7, z: z1 - 0.7, kind: 'cherry', s: 0.95 },
  );
  // (the L-shaped restaurant fills its blocks' width: no pines beside it, its own lamps)
  if (kind !== 'restaurant') {
    for (let z = z0 + 1.4; z < front - 0.4; z += 2.7) {
      out.trees.push(
        { x: x0 + 0.6, z, kind: 'pine', s: 0.85 },
        { x: x1 - 0.6, z, kind: 'pine', s: 0.85 },
      );
    }
    out.furniture.push(
      lampAt(x0 + 0.9, front + 0.9),
      lampAt(x1 - 0.9, front + 0.9),
      lampAt(cx - 2.8, z1 - 0.5),
      lampAt(cx + 2.8, z1 - 0.5),
    );
  }
  const pair = (dx: number, z: number, add: (x: number, z: number) => void) => {
    add(cx - dx, z);
    add(cx + dx, z);
  };
  switch (kind) {
    case 'restaurant': {
      // V26-73: the wing of the L; the terrace in its inner corner, either side of the walk from the door to the street
      out.boxes.push({ part: 'wing', ...RESTAURANT_WING });
      const ax = plan.door.x;
      for (const x of [ax - 3.9, ax + 3.3])
        for (const dz of [2.6, 5.6, 8.6])
          out.discs.push({ part: 'table', x, z: front + dz, r: 0.75 });
      for (const dz of [2.1, 5.1, 8.1])
        for (const sx of [-1, 1])
          out.discs.push({ part: 'bollard', x: ax + sx * 1.7, z: front + dz, r: 0.1 });
      // V26-72: big planters with olive trees by the street instead of stone lions
      for (const sx of [-1, 1])
        out.boxes.push({ part: 'planterTree', x: ax + sx * 1.9, z: z1 - 0.7, w: 0.8, d: 0.8 });
      out.boxes.push({ part: 'menu', x: ax + 2.1, z: front + 0.8, w: 0.7, d: 0.3 });
      // V26-88 (owner 2026-12-02: «Giảm bớt đèn đường ở nhà hàng — chỗ gần bụi tre»): the lamps beside the bamboo (the
      // two bamboo planters by the street, the grove at the building's end) are gone — its stone lanterns light the terrace
      break;
    }
    case 'hotel':
      out.discs.push({ part: 'fountain', x: cx, z: front + 4.6, r: 1.7 });
      for (const dx of [5.0, 4.2, 3.4])
        out.discs.push({ part: 'flag', x: cx - dx, z: front + 1.0, r: 0.1 });
      out.boxes.push(
        { part: 'car', x: cx + 2.6, z: front + 1.6, w: 0.85, d: 1.7 },
        { part: 'pool', x: cx + 5.6, z: front + 4.4, w: 3.2, d: 4.6 },
      );
      out.trees.push({ x: cx - 5.6, z: front + 5.0, kind: 'tree', s: 1.1 });
      out.beds.push(
        { x: cx - 4.0, z: front + 7.4, r: 0.6 },
        { x: cx + 4.0, z: front + 7.8, r: 0.6 },
      );
      break;
    case 'market':
      for (const dz of [2.4, 5.4])
        for (const dx of [3.2, 6.0])
          pair(dx, front + dz, (x, z) => out.boxes.push({ part: 'stall', x, z, w: 2.2, d: 1.5 }));
      out.boxes.push({ part: 'carts', x: cx - 2.4, z: front + 0.8, w: 1.2, d: 0.5 });
      break;
    case 'cafe':
      for (const dz of [2.2, 4.8])
        for (const dx of [3.0, 5.4])
          pair(dx, front + dz, (x, z) => out.discs.push({ part: 'table', x, z, r: 0.7 }));
      for (const dz of [1.0, 3.5, 6.0])
        pair(1.6, front + dz, (x, z) =>
          out.furniture.push({ kind: 'planter', x, z, ry: 0, y: 0.075 }),
        );
      out.boxes.push({ part: 'bikes', x: cx - 5.5, z: z1 - 0.7, w: 2.2, d: 0.5 });
      break;
    case 'transit':
      out.boxes.push(
        { part: 'bus', x: cx - 4.6, z: front + 1.9, w: 3.0, d: 1.1 },
        { part: 'bus', x: cx - 4.6, z: front + 4.3, w: 3.0, d: 1.1 },
        { part: 'shelter', x: cx - 4.6, z: front + 6.4, w: 2.6, d: 0.7 },
        { part: 'metro', x: cx + 4.4, z: front + 5.4, w: 2.6, d: 1.8 },
      );
      for (const dx of [3.0, 4.0, 5.0])
        out.boxes.push({ part: 'taxi', x: cx + dx, z: front + 2.0, w: 0.8, d: 1.5 });
      out.discs.push({ part: 'signpost', x: cx + 1.8, z: z1 - 0.9, r: 0.1 });
      break;
    case 'bank':
      out.boxes.push(
        { part: 'atm', x: cx + 3.4, z: front + 0.9, w: 0.9, d: 0.6 },
        { part: 'van', x: cx - 6.0, z: front + 3.2, w: 0.9, d: 1.8 },
      );
      out.discs.push(
        { part: 'mailbox', x: cx - 3.4, z: front + 1.0, r: 0.2 },
        { part: 'mailbox', x: cx - 4.0, z: front + 1.0, r: 0.2 },
        { part: 'clockpost', x: cx + 5.8, z: front + 4.4, r: 0.25 },
        { part: 'flag', x: cx - 2.2, z: z1 - 0.8, r: 0.1 },
        { part: 'flag', x: cx + 2.2, z: z1 - 0.8, r: 0.1 },
      );
      out.beds.push(
        { x: cx - 4.0, z: front + 5.4, r: 0.9 },
        { x: cx + 3.0, z: front + 5.4, r: 0.9 },
      );
      break;
  }
}

function civicLayout(kind: CivicKind, r: Rect): CivicLayout {
  const out: CivicLayout = {
    kind,
    r,
    boxes: [],
    discs: [],
    fences: [],
    trees: [],
    beds: [],
    hedges: [],
    furniture: [],
  };
  const { x0, x1, z0, z1 } = r;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const D = z1 - z0;
  switch (kind) {
    case 'community': {
      // the forecourt in front of the hall (its building is the item): a round fountain on the axis, two flagpoles, rows
      // of trees on both sides, benches facing the fountain, flower beds, lamps; trees beside the building
      const front = COMMUNITY.z + COMMUNITY.d / 2;
      const fz = (front + z1) / 2 + 0.3;
      out.discs.push(
        { part: 'fountain', x: COMMUNITY.x, z: fz, r: 1.5 },
        { part: 'flag', x: COMMUNITY.x - 5.6, z: front + 1.3, r: 0.1 },
        { part: 'flag', x: COMMUNITY.x + 5.6, z: front + 1.3, r: 0.1 },
      );
      for (const x of [x0 + 0.9, x1 - 0.9]) {
        for (const z of [front + 1.5, front + 3.6, front + 5.7, z1 - 0.8])
          out.trees.push({ x, z, kind: 'tree', s: 1.05 });
        for (const z of [z0 + 1.4, z0 + 4.4]) out.trees.push({ x, z, kind: 'pine', s: 0.95 });
      }
      out.furniture.push(
        benchAt(COMMUNITY.x - 3.0, fz, 1, 0),
        benchAt(COMMUNITY.x + 3.0, fz, -1, 0),
        lampAt(COMMUNITY.x - 2.4, front + 1.2),
        lampAt(COMMUNITY.x + 2.4, front + 1.2),
        lampAt(COMMUNITY.x - 2.4, z1 - 0.6),
        lampAt(COMMUNITY.x + 2.4, z1 - 0.6),
      );
      out.beds.push(
        { x: COMMUNITY.x - 4.2, z: fz + 1.6, r: 0.6 },
        { x: COMMUNITY.x + 4.2, z: fz + 1.6, r: 0.6 },
      );
      break;
    }
    case 'lucky':
      // a small garden behind the shop: two cherry trees, flower beds
      out.trees.push(
        { x: x0 + 0.7, z: z0 + 0.8, kind: 'cherry', s: 0.95 },
        { x: x1 - 0.7, z: z0 + 0.8, kind: 'cherry', s: 0.95 },
      );
      out.beds.push({ x: cx - 1.0, z: z0 + 0.8, r: 0.45 }, { x: cx + 1.0, z: z0 + 0.8, r: 0.45 });
      break;
    case 'clock': {
      // a paved square: the clock tower in a round flower ring, benches facing it, a lamp each side, a tree in each corner
      // V26-83 (owner 2026-12-01: «Làm tháp đồng hồ to và đẹp hơn»): a grand tower on a stepped podium, a wider ring
      out.boxes.push({ part: 'tower', x: cx, z: cz, w: 2.4, d: 2.4 });
      out.discs.push({ part: 'ring', x: cx, z: cz, r: 1.95 });
      for (const [fx, fz] of [
        [0, 1],
        [0, -1],
      ] as const)
        out.furniture.push(benchAt(cx - fx * 2.65, cz - fz * 2.65, fx, fz));
      out.furniture.push(lampAt(cx - 2.65, cz), lampAt(cx + 2.65, cz));
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          out.trees.push({ x: cx + sx * 2.5, z: cz + sz * 2.5, kind: 'cherry', s: 0.85 });
      break;
    }
    case 'garden': {
      // a small public garden: low hedges round it with an opening in each side, cross paths, a statue in the middle,
      // four flower beds, trees in the corners, benches by the paths
      const m = 0.25;
      const gap = 1.5;
      const runX = (z: number) => {
        out.hedges.push({ x: (x0 + m + cx - gap / 2) / 2, z, w: cx - gap / 2 - x0 - m, d: 0.3 });
        out.hedges.push({ x: (cx + gap / 2 + x1 - m) / 2, z, w: x1 - m - cx - gap / 2, d: 0.3 });
      };
      const runZ = (x: number) => {
        out.hedges.push({ x, z: (z0 + m + cz - gap / 2) / 2, w: 0.3, d: cz - gap / 2 - z0 - m });
        out.hedges.push({ x, z: (cz + gap / 2 + z1 - m) / 2, w: 0.3, d: z1 - m - cz - gap / 2 });
      };
      runX(z0 + m);
      runX(z1 - m);
      runZ(x0 + m);
      runZ(x1 - m);
      out.discs.push({ part: 'statue', x: cx, z: cz, r: 0.6 });
      const qz = D / 2 - 1.55;
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          out.beds.push({ x: cx + sx * 1.45, z: cz + sz * Math.min(qz, 1.45), r: 0.5 });
          out.trees.push({
            x: cx + sx * 2.3,
            z: cz + sz * (D / 2 - 0.95),
            kind: sz < 0 ? 'cherry' : 'tree',
            s: 0.95,
          });
        }
      out.furniture.push(
        benchAt(cx - 1.25, cz + qz + 0.25, 1, 0),
        benchAt(cx + 1.25, cz - qz - 0.25, -1, 0),
      );
      break;
    }
    case 'playground': {
      // a soft playground behind a low fence (openings towards the park and the street): swings, a slide, a seesaw, a
      // sandbox, a climbing dome
      out.fences.push(...fenceRound(r, 0.15, 1.5, ['n', 's']));
      out.boxes.push(
        { part: 'swings', x: cx - 1.55, z: cz - 1.55, w: 2.4, d: 1.0 },
        { part: 'slide', x: cx + 1.8, z: cz - 1.25, w: 0.8, d: 2.3 },
        { part: 'seesaw', x: cx - 1.55, z: cz + 0.55, w: 1.8, d: 0.4 },
        { part: 'sandbox', x: cx - 1.45, z: cz + 2.05, w: 1.7, d: 1.1 },
      );
      out.discs.push({ part: 'dome', x: cx + 1.65, z: cz + 1.6, r: 0.8 });
      break;
    }
    case 'court': {
      // a basketball court in a tall mesh fence (openings in the east and west sides), a hoop at each end, benches
      out.fences.push(...fenceRound(r, 0.2, 1.3, ['e', 'w']));
      out.discs.push(
        { part: 'hoop', x: cx, z: cz - 2.6, r: 0.14 },
        { part: 'hoop', x: cx, z: cz + 2.6, r: 0.14 },
      );
      out.furniture.push(benchAt(x0 + 0.6, cz - 1.7, 1, 0), benchAt(x1 - 0.6, cz + 1.7, -1, 0));
      break;
    }
    case 'busdepot': {
      // the bus station: a long canopy over a waiting bench (north side), three buses parked in their bays, a kiosk
      out.boxes.push({ part: 'canopy', x: cx, z: z0 + 0.6, w: 5.2, d: 0.8 });
      for (const dx of [-2.0, 0, 2.0])
        out.boxes.push({ part: 'bus', x: cx + dx, z: z0 + 3.25, w: 1.05, d: 3.0 });
      out.boxes.push({ part: 'kiosk', x: x1 - 0.55, z: z1 - 0.55, w: 0.7, d: 0.7 });
      break;
    }
    case 'parking': {
      // a car park: two rows of stalls along the middle aisle, six cars, the attendant's booth
      const xs = [-2.2, -0.75, 0.75, 2.2];
      xs.forEach((dx, i) => {
        if (i !== 1) out.boxes.push({ part: 'car', x: cx + dx, z: z0 + 1.0, w: 0.8, d: 1.55 });
        if (i !== 2) out.boxes.push({ part: 'car', x: cx + dx, z: z1 - 1.0, w: 0.8, d: 1.55 });
      });
      out.boxes.push({ part: 'booth', x: x0 + 0.45, z: cz, w: 0.6, d: 0.6 });
      break;
    }
    case 'library': {
      // the library on the street front (steps included), a reading garden behind it
      out.boxes.push({ part: 'library', x: cx, z: z1 - 0.3 - 1.8, w: 5.4, d: 3.6 });
      for (const sx of [-1, 1]) {
        out.trees.push({ x: cx + sx * 2.3, z: z0 + 0.95, kind: 'tree', s: 0.85 });
        out.beds.push({ x: cx + sx * 1.0, z: z0 + 0.9, r: 0.38 });
      }
      break;
    }
    case 'school': {
      // the school at the back, the schoolyard in front with a flagpole, a fence with a gate on the street, two trees
      out.boxes.push({ part: 'school', x: cx, z: z0 + 1.25, w: 5.8, d: 2.1 });
      out.discs.push({ part: 'flag', x: cx, z: cz + 0.9, r: 0.12 });
      const fz = z1 - 0.15;
      out.fences.push(
        { ax: x0 + 0.1, az: fz, bx: cx - 0.85, bz: fz },
        { ax: cx + 0.85, az: fz, bx: x1 - 0.1, bz: fz },
        { ax: x0 + 0.1, az: z0 + 2.4, bx: x0 + 0.1, bz: fz },
        { ax: x1 - 0.1, az: z0 + 2.4, bx: x1 - 0.1, bz: fz },
      );
      out.trees.push(
        { x: x0 + 0.75, z: z1 - 1.0, kind: 'tree', s: 0.9 },
        { x: x1 - 0.75, z: z1 - 1.0, kind: 'tree', s: 0.9 },
      );
      break;
    }
    case 'fire': {
      // the fire station at the back with two garage doors, the drill tower in its corner, a fire engine on the apron
      out.boxes.push(
        { part: 'fire', x: x0 + 0.1 + 2.5, z: z0 + 1.6, w: 5.0, d: 3.0 },
        { part: 'tower', x: x1 - 0.5, z: z0 + 0.6, w: 0.8, d: 0.8 },
        { part: 'engine', x: x0 + 1.6, z: z1 - 1.45, w: 1.0, d: 2.2 },
      );
      break;
    }
    case 'police': {
      // the police station, a police car parked in front, a flagpole, planters by the door
      out.boxes.push(
        { part: 'police', x: cx, z: z0 + 1.7, w: 5.0, d: 3.2 },
        { part: 'car', x: cx + 1.9, z: z1 - 1.1, w: 0.85, d: 1.6 },
      );
      out.discs.push({ part: 'flag', x: cx - 2.1, z: z1 - 1.0, r: 0.1 });
      out.furniture.push(
        { kind: 'planter', x: cx - 0.95, z: z0 + 3.65, ry: 0, y: 0.075 },
        { kind: 'planter', x: cx + 0.95, z: z0 + 3.65, ry: 0, y: 0.075 },
      );
      break;
    }
    case 'restaurant':
    case 'hotel':
    case 'market':
    case 'cafe':
    case 'transit':
    case 'bank':
      topicCourt(out, kind);
      break;
    case 'hospital': {
      // the forecourt in front of the hospital: a drop-off before the entrance, a round garden with the red-cross emblem on
      // the axis, two ambulances at the emergency entrance (east wing), a car park (west), the name stone by the street,
      // trees beside the building and along the street, lamps beside the drive
      const front = HOSPITAL.z + HOSPITAL.d / 2;
      const gz = (front + z1) / 2 + 0.3;
      out.discs.push({ part: 'emblem', x: cx, z: gz, r: 0.5 });
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) out.beds.push({ x: cx + sx * 0.95, z: gz + sz * 0.95, r: 0.36 });
      out.boxes.push(
        { part: 'ambulance', x: cx + 5.4, z: front + 2.2, w: 0.75, d: 1.7 },
        { part: 'ambulance', x: cx + 6.6, z: front + 2.2, w: 0.75, d: 1.7 },
        { part: 'monolith', x: cx + 5.6, z: z1 - 0.9, w: 2.6, d: 0.45 },
      );
      for (const dx of [-7.4, -6.45, -5.5])
        for (const dz of [2.3, 5.3])
          out.boxes.push({ part: 'car', x: cx + dx, z: front + dz, w: 0.8, d: 1.55 });
      for (const z of [z0 + 1.4, z0 + 4.1, z0 + 6.8]) {
        out.trees.push({ x: x0 + 0.6, z, kind: 'pine', s: 0.85 });
        out.trees.push({ x: x1 - 0.6, z, kind: 'pine', s: 0.85 });
      }
      out.trees.push(
        { x: x0 + 0.7, z: z1 - 0.7, kind: 'tree', s: 1.0 },
        { x: cx - 4.4, z: z1 - 0.7, kind: 'tree', s: 1.0 },
        { x: x1 - 0.6, z: front + 5.2, kind: 'tree', s: 1.0 },
        { x: x1 - 0.6, z: z1 - 0.7, kind: 'cherry', s: 0.95 },
      );
      out.furniture.push(
        lampAt(cx - 4.3, front + 3.4),
        lampAt(cx + 4.3, front + 3.4),
        lampAt(cx - 4.3, z1 - 0.5),
        lampAt(cx + 4.3, z1 - 0.5),
      );
      break;
    }
    case 'farm': {
      // the dairy farm (V26-70) — the barn is the item; around it: the gate on the lane, the farmhouse and three small
      // wooden cabins, the open cow shed, the hay barn, two silos, round hay bales on the hay field with a tractor and its
      // hay trailer, a tractor parked in the yard, milk cans by the barn; south of the lane (owner 2026-12-01, replacing the
      // pasture and the fodder field) wet rice paddies between earthen bunds — two wide bunds crossing them are walkable —
      // and one large windmill on a mound in their corner by the lane
      const X0 = x0;
      const atGround = (fu: Furniture): Furniture => ({ ...fu, y: 0 });
      out.discs.push(
        { part: 'gatepost', x: FARM_GATE.x, z: -FARM_GATE.half, r: 0.16 },
        { part: 'gatepost', x: FARM_GATE.x, z: FARM_GATE.half, r: 0.16 },
        { part: 'silo', x: X0 + 26.0, z: -10.0, r: 1.05 },
        { part: 'silo', x: X0 + 28.4, z: -9.2, r: 0.9 },
        { part: 'mill', x: FARM_MILL.x, z: FARM_MILL.z, r: FARM_MILL.r },
      );
      out.fences.push(
        { ax: FARM_GATE.x, az: FARM_GATE.half, bx: FARM_GATE.x, bz: 3.6 },
        { ax: FARM_GATE.x, az: -FARM_GATE.half, bx: FARM_GATE.x, bz: -7.5 },
      );
      out.boxes.push(
        { part: 'farmhouse', x: X0 + 8.5, z: -6.2, w: 4.2, d: 3.6 },
        { part: 'cabin', x: X0 + 5.0, z: -15.6, w: 2.8, d: 2.6 },
        { part: 'cabin', x: X0 + 5.0, z: -21.8, w: 2.8, d: 2.6 },
        { part: 'cabin', x: X0 + 10.2, z: -13.4, w: 2.8, d: 2.6 },
        { part: 'shed', x: X0 + 17.0, z: -19.6, w: 11.0, d: 4.6 },
        { part: 'haybarn', x: X0 + 28.2, z: -19.2, w: 4.4, d: 3.6 },
        { part: 'bales', x: X0 + 31.4, z: -14.2, w: 1.8, d: 1.1 },
        { part: 'cans', x: X0 + 23.6, z: -4.7, w: 0.9, d: 0.45 },
        // tractors: length along z (nose +z) when d > w, along x (nose +x) otherwise; 'haul' pulls a hay trailer
        { part: 'tractor', x: X0 + 14.4, z: -3.4, w: 1.3, d: 2.2 },
        { part: 'haul', x: X0 + 8.0, z: -26.6, w: 4.2, d: 1.4 },
      );
      [14, 17.5, 21, 24.5, 28, 31.5].forEach((dx, i) =>
        out.discs.push({ part: 'bale', x: X0 + dx, z: i % 2 ? -27.6 : -25.6, r: 0.55 }),
      );
      // the paddies: a grid of flooded fields (obstacles) between narrow bunds, one wide bund along x and one along z
      for (const p of FARM_PADDIES) out.boxes.push({ part: 'paddy', ...p });
      out.trees.push(
        ...[16, 20, 30, 34].map((dx): TreePlan => ({ x: X0 + dx, z: 2.7, kind: 'tree', s: 1.0 })),
        { x: X0 + 1.4, z: -10.0, kind: 'tree', s: 1.1 },
        { x: X0 + 1.4, z: -18.6, kind: 'pine', s: 1.1 },
        { x: X0 + 12.0, z: -9.6, kind: 'tree', s: 1.0 },
        { x: X0 + 1.2, z: 8.0, kind: 'tree', s: 1.15 },
        { x: X0 + 1.2, z: 16.0, kind: 'pine', s: 1.1 },
        { x: X0 + 1.2, z: 24.0, kind: 'tree', s: 1.1 },
        { x: X0 + 3.0, z: -28.2, kind: 'pine', s: 1.15 },
        { x: X0 + 35.6, z: -27.0, kind: 'pine', s: 1.2 },
        { x: X0 + 35.6, z: -2.6, kind: 'tree', s: 1.1 },
        // (2026-12-10) round the lake's meadow, clear of its water and of the river's mouth
        // (V26-109: 3.2 beyond its bent shore, between its jetties)
        ...(
          [
            [-1.55, 'tree', 1.15],
            [-2.6, 'pine', 1.1],
            [2.9, 'tree', 1.2],
            [1.85, 'cherry', 1.0],
            [0.75, 'tree', 1.1],
            [0.2, 'pine', 1.15],
          ] as const
        ).map(([a, kind, s]): TreePlan => ({ ...farmLakeShore(a, 3.2), kind, s })),
      );
      out.beds.push({ x: X0 + 6.0, z: -3.7, r: 0.35 }, { x: X0 + 11.0, z: -3.7, r: 0.35 });
      out.furniture.push(
        atGround(benchAt(X0 + 12.6, -4.2, 0, 1)),
        atGround(lampAt(FARM_GATE.x + 0.7, -2.3)),
        atGround(lampAt(FARM_GATE.x + 0.7, 2.3)),
      );
      break;
    }
    case 'busstop':
      // the shelter (bench, glass back, roof) and the stop sign at the kerb
      out.boxes.push({ part: 'shelter', x: cx, z: z0 + 0.42, w: 2.0, d: 0.75 });
      out.discs.push({
        part: 'stopsign',
        x: cx + 1.35,
        z: z1 + STREET_HALF - ROAD_HALF - 0.2,
        r: 0.08,
      });
      break;
  }
  return out;
}

/** Every civic place of the town (V26-69), in a fixed order. */
/** V26-76: the item whose forecourt a civic layout is (the landmarks), to turn it with its building. */
const LAYOUT_ITEM: Partial<Record<CivicKind, keyof typeof SOUTH_PLANS>> = {
  community: 'community',
  hospital: 'conv6',
  restaurant: 'conv1',
  hotel: 'conv2',
  market: 'conv3',
  cafe: 'conv4',
  transit: 'conv5',
  bank: 'conv7',
  lucky: 'lucky',
};
function turnLayout(l: CivicLayout, cx: number, cz: number, q: number): CivicLayout {
  const a = TURN_ANGLES[q] ?? 0;
  const odd = q % 2 === 1;
  const pt = (x: number, z: number) => turnPoint(cx, cz, q, x, z);
  const c0 = pt(l.r.x0, l.r.z0);
  const c1 = pt(l.r.x1, l.r.z1);
  return {
    kind: l.kind,
    r: {
      x0: Math.min(c0.x, c1.x),
      x1: Math.max(c0.x, c1.x),
      z0: Math.min(c0.z, c1.z),
      z1: Math.max(c0.z, c1.z),
    },
    boxes: l.boxes.map((b) => ({ ...b, ...pt(b.x, b.z), w: odd ? b.d : b.w, d: odd ? b.w : b.d })),
    discs: l.discs.map((d) => ({ ...d, ...pt(d.x, d.z), ry: (d.ry ?? 0) + a })),
    fences: l.fences.map((g) => {
      const p0 = pt(g.ax, g.az);
      const p1 = pt(g.bx, g.bz);
      return { ax: p0.x, az: p0.z, bx: p1.x, bz: p1.z };
    }),
    trees: l.trees.map((t) => ({ ...t, ...pt(t.x, t.z) })),
    beds: l.beds.map((b) => ({ ...b, ...pt(b.x, b.z) })),
    hedges: l.hedges.map((h) => ({
      ...h,
      ...pt(h.x, h.z),
      w: odd ? h.d : h.w,
      d: odd ? h.w : h.d,
    })),
    furniture: l.furniture.map((u) => ({ ...u, ...pt(u.x, u.z), ry: u.ry + a })),
    turn: { cx, cz, ry: a },
    local: l,
  };
}

export const CIVIC_LAYOUTS: readonly CivicLayout[] = [
  ...CIVIC_BLOCKS.map((c) => {
    const l = civicLayout(c.kind, c.r);
    const id = LAYOUT_ITEM[c.kind];
    const q = id ? (LANDMARK_TURNS[id] ?? 0) : 0;
    if (!id || !q) return l;
    const centre = turnCentre(id);
    return turnLayout(l, centre.x, centre.z, q);
  }),
  ...BUS_STOPS.map((s) =>
    civicLayout('busstop', {
      x0: s.x - 1.1,
      x1: s.x + 1.1,
      z0: s.street - STREET_HALF - 0.85,
      z1: s.street - STREET_HALF,
    }),
  ),
];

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
        const cut =
          inside(PARK_BLOCK, x, z) ||
          inside(LOT_BLOCK, x, z) ||
          inside(COMMUNITY_BLOCK, x, z) ||
          inTopicBlock(x, z);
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
  /** V26-76: + road signs and traffic lights at the centre's crossings. */
  kind: 'lamp' | 'bench' | 'planter' | 'sign' | 'signal';
  /** V26-76: which road sign. */
  sign?: 'stop' | 'walk' | 'limit' | 'oneway' | 'noparking';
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
    // the park's entrances, outside on its sidewalk
    { x: 0, z: -PARK_IN - 0.5 },
    { x: 0, z: PARK_IN + 0.5 },
    { x: -PARK_IN - 0.5, z: 0 },
    { x: PARK_IN + 0.5, z: 0 },
    { x: PARK_IN + 0.5, z: -PARK_IN - 0.5 },
  ];
  const clear = (x: number, z: number) => keep.every((d) => Math.hypot(d.x - x, d.z - z) > 1.6);
  // V26-88: no street lamp on the sidewalk beside the restaurant's bamboo planters
  const bamboo = CIVIC_LAYOUTS.filter((l) => l.kind === 'restaurant').flatMap((l) =>
    l.boxes.filter((b) => b.part === 'planterTree'),
  );
  const byBamboo = (x: number, z: number) => bamboo.some((b) => Math.hypot(b.x - x, b.z - z) < 3.8);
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
      // V26-80: none on the park's own sidewalks (its covered walk lines them)
      const onPark = Math.abs(x) < PARK_BLOCK.x1 && Math.abs(z) < PARK_BLOCK.z1;
      if (kind === 'lamp' && byBamboo(x, z)) continue;
      if (within(CORE, x, z) && clear(x, z) && !onPark) out.push({ kind, x, z, ry: 0 });
    }
  }
  // V26-76 (owner 2026-12-01: «biển báo trên đường trong trung tâm thành phố»): at every crossing of the centre with at
  // least three arms, something on two opposite corners of its sidewalks. V26-79 (owner: too many traffic lights, in
  // places that make no sense): a traffic light only at a real crossroads (four arms, zebra crossings on each) — one,
  // on its corner that is not the park, its arm reaching over the carriageway — and a street lamp on the opposite
  // corner; the T-junctions round the park get street lamps; elsewhere pairs of signs (stop / pedestrian crossing,
  // speed limit / no parking, one way)
  const has = (axis: 'x' | 'z', at: number, along: number) =>
    STREET_SEGMENTS.some(
      (g) => g.axis === axis && g.at === at && along > g.from - 0.01 && along < g.to + 0.01,
    );
  const pairs: [NonNullable<Furniture['sign']>, NonNullable<Furniture['sign']>][] = [
    ['stop', 'walk'],
    ['limit', 'noparking'],
    ['oneway', 'walk'],
  ];
  let k = 0;
  for (const jx of X_STREETS)
    for (const jz of Z_STREETS) {
      if (!within(CORE, jx, jz)) continue;
      const arms =
        Number(has('z', jz, jx - 1)) +
        Number(has('z', jz, jx + 1)) +
        Number(has('x', jx, jz - 1)) +
        Number(has('x', jx, jz + 1));
      if (arms < 3) continue;
      const nearPark = Math.abs(jx) <= 10 && Math.abs(jz) <= 10;
      const pair = pairs[k % pairs.length] ?? pairs[0];
      k += 1;
      const corners = [
        [1, 1],
        [-1, -1],
      ] as const;
      const inPark = (sx: number, sz: number) =>
        Math.abs(jx + sx * 1.55) < PARK_BLOCK.x1 && Math.abs(jz + sz * 1.55) < PARK_BLOCK.z1;
      // the corner of a crossroads that holds its traffic light: the first one off the park
      const lightAt = arms === 4 ? corners.findIndex(([sx, sz]) => !inPark(sx, sz)) : -1;
      corners.forEach(([sx, sz], i) => {
        const x = jx + sx * 1.55;
        const z = jz + sz * 1.55;
        if (!keep.every((d) => Math.hypot(d.x - x, d.z - z) > 1.2)) return;
        if (i === lightAt) {
          // the arm reaches over the street along x, towards its carriageway
          out.push({ kind: 'signal', x, z, ry: sz > 0 ? Math.PI : 0 });
        } else if (inPark(sx, sz)) {
          // V26-80: nothing on the park's own corners (fewer lamps in the park)
        } else if (arms === 4 || nearPark) {
          out.push({ kind: 'lamp', x, z, ry: 0 });
        } else {
          out.push({ kind: 'sign', sign: pair?.[i] ?? 'stop', x, z, ry: i ? Math.PI / 2 : 0 });
        }
      });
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
  /**
   * V26-69: 'community' = the community house's 2 × 2 blocks, 'civic' = a block taken by a civic place; V26-70 /
   * V26-71: 'topic' = the 2 × 2 blocks of a topic landmark.
   */
  kind: 'houses' | 'park' | 'lot' | 'community' | 'civic' | 'topic';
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
      if (
        within(PARK_BLOCK, mx, mz) ||
        within(LOT_BLOCK, mx, mz) ||
        within(COMMUNITY_BLOCK, mx, mz) ||
        inTopicBlock(mx, mz, false)
      )
        continue;
      const civic = CIVIC_LAYOUTS.some(
        (c) => c.kind !== 'busstop' && c.kind !== 'farm' && within(c.r, mx, mz),
      );
      // (a topic landmark's forecourt is a civic layout too, but its blocks are pushed below as 'topic')
      out.push({ r: { x0, x1, z0, z1 }, kind: civic ? 'civic' : 'houses' });
    }
  out.push(
    { r: PARK_BLOCK, kind: 'park' },
    { r: LOT_BLOCK, kind: 'lot' },
    { r: COMMUNITY_BLOCK, kind: 'community' },
    ...TOPIC_BUILDING_IDS.map((id): TownBlock => ({ r: TOPIC_BLOCKS[id], kind: 'topic' })),
  );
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
    // V26-80 (owner: fewer lamps in the park): every other one
    if (i % 2) continue;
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
  // the buildings of §7 and (V26-69) the bus shelters' slots: the house rows leave room for them
  const plans = [
    ...Object.values(ITEM_PLANS),
    ...CIVIC_LAYOUTS.filter((c) => c.kind === 'busstop').map((c) => ({
      x: (c.r.x0 + c.r.x1) / 2,
      z: (c.r.z0 + c.r.z1) / 2,
      w: c.r.x1 - c.r.x0,
      d: c.r.z1 - c.r.z0,
    })),
  ];
  const onPlan = (x: number, z: number, m: number) =>
    plans.some((p) => Math.abs(p.x - x) < p.w / 2 + m && Math.abs(p.z - z) < p.d / 2 + m);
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
    // V26-69: a block holding a building of §7 or a bus shelter is never a garden
    const holds = plans.some((p) => within({ x0, x1, z0, z1 }, p.x, p.z));
    if (!core && rng() < 0.12 && !holds) {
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
      if (row === 'back' && rng() < 0.7) {
        const tx = bx + (rng() - 0.5) * 3;
        if (!onPlan(tx, bz + 0.3, 0.5))
          out.trees.push({ x: tx, z: bz + 0.3, kind: 'tree', s: 0.6 });
      }
      last = null;
    }
  }

  /* V26-69: the civic places' trees, beds, hedges and furniture */
  for (const c of CIVIC_LAYOUTS) {
    out.trees.push(...c.trees);
    out.beds.push(...c.beds);
    out.hedges.push(...c.hedges);
    out.furniture.push(...c.furniture);
  }

  /* V26-107: the riverside village's trees */
  out.trees.push(...VILLAGE.trees);

  // V26-82 (owner 2026-12-01: «Gỡ các trụ cột có các cầu thang bắt dài»): the V26-76 covered walk round the park —
  // its posts and the slatted pergola they carried — is withdrawn; the park's hedge border and pillars stay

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
    if (Math.abs(z - (FARM_PATH.z0 + FARM_PATH.z1) / 2) < 2.6 && x > TOWN.x1) continue;
    if (Math.abs(x - (NORTH_LANE.x0 + NORTH_LANE.x1) / 2) < 2.6 && z < TOWN.z0) continue;
    if (out.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 2.6)) continue;
    out.trees.push({ x, z, kind, s });
    placed += 1;
  }

  /* V26-107: the north outskirts — scattered trees on the grass, clear of the mountains, the river, the bridges, the lane,
     the village and its paths */
  const nrng = seeded(10107);
  const vrects: TurnedBox[] = [
    ...VILLAGE.houses.map(villagePad),
    ...VILLAGE.huts.map(hutWithDeck),
    ...VILLAGE.paddies,
    ...VILLAGE.plots,
    ...[
      ...VILLAGE.stacks,
      ...VILLAGE.bamboo,
      ...VILLAGE.bushes,
      ...VILLAGE.palms,
      VILLAGE.wheel,
    ].map((d) => ({
      x: d.x,
      z: d.z,
      w: 2 * d.r,
      d: 2 * d.r,
      ry: 0,
    })),
  ];
  const clear = (r: TurnedBox, x: number, z: number) => {
    const dx = x - r.x;
    const dz = z - r.z;
    const lx = dx * Math.cos(r.ry) - dz * Math.sin(r.ry);
    const lz = dx * Math.sin(r.ry) + dz * Math.cos(r.ry);
    return Math.hypot(Math.max(0, Math.abs(lx) - r.w / 2), Math.max(0, Math.abs(lz) - r.d / 2));
  };
  const offTrail = (x: number, z: number) =>
    VILLAGE.trails.every((t) =>
      t.pts.every((a, i) => {
        const b = t.pts[i + 1];
        if (!b) return true;
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        const l = dx * dx + dz * dz;
        const u = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)) : 0;
        return Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u) - t.w / 2 >= 0.9;
      }),
    );
  let northPlaced = 0;
  for (let k = 0; k < 8000 && northPlaced < 80; k++) {
    const x = NORTH_OUTSKIRTS.x0 + 1 + nrng() * (NORTH_OUTSKIRTS.x1 - NORTH_OUTSKIRTS.x0 - 2);
    const z = NORTH_OUTSKIRTS.z0 + 2.4 + nrng() * (NORTH_OUTSKIRTS.z1 - NORTH_OUTSKIRTS.z0 - 3.6);
    const kind: TreePlan['kind'] = nrng() < 0.45 ? 'pine' : 'tree';
    const s = 1 + nrng() * 0.6;
    const u = (x - MOUNTAINS.x) / (MOUNTAINS.rx + 2.5);
    const v = (z - MOUNTAINS.z) / (MOUNTAINS.rz + 2.5);
    if (u * u + v * v < 1) continue;
    if (Math.abs(x - LANE_BRIDGE.x) < 2.6 || riverClearance(x, z) < 2.2) continue;
    if (
      RIVER_BRIDGES.some((b) => Math.abs(x - b.x) < b.half + 1.6 && Math.abs(z - b.z) < b.len + 1.6)
    )
      continue;
    if (vrects.some((r) => clear(r, x, z) < 1.6) || !offTrail(x, z)) continue;
    if (VILLAGE.clearings.some((e) => Math.hypot(x - e.x, z - e.z) < Math.max(e.rx, e.rz) + 1))
      continue;
    if (out.trees.some((t) => Math.hypot(t.x - x, t.z - z) < 2.6)) continue;
    out.trees.push({ x, z, kind, s });
    northPlaced += 1;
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
    if (
      inRect(
        { x0: tp.x - tp.w / 2, x1: tp.x + tp.w / 2, z0: tp.z - tp.d / 2, z1: tp.z + tp.d / 2 },
        x,
        z,
        2.2,
      )
    )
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
const FURNITURE_FOOT = { lamp: 0.13, bench: 0.55, planter: 0.36, sign: 0.08, signal: 0.1 } as const;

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
  // V26-107: the north forest strip except the village lane
  {
    kind: 'rect',
    x0: NORTH_BARRIER.x0,
    x1: NORTH_LANE.x0,
    z0: NORTH_BARRIER.z0,
    z1: NORTH_BARRIER.z1,
  },
  {
    kind: 'rect',
    x0: NORTH_LANE.x1,
    x1: NORTH_BARRIER.x1,
    z0: NORTH_BARRIER.z0,
    z1: NORTH_BARRIER.z1,
  },
  // 024 V26-67 (AC-2.2): the west forest strip except "Đường lên chùa", and the woods north / south of the west outskirts
  {
    kind: 'rect',
    x0: WEST_BARRIER.x0,
    x1: WEST_BARRIER.x1,
    z0: WEST_BARRIER.z0 - 5,
    z1: TEMPLE_PATH.z0,
  },
  {
    kind: 'rect',
    x0: WEST_BARRIER.x0,
    x1: WEST_BARRIER.x1,
    z0: TEMPLE_PATH.z1,
    z1: WEST_BARRIER.z1 + 5,
  },
  // (grown outwards only — beyond the map's edge —, never into the outskirts; V26-107: nor into the north ones)
  ...WEST_WOODS.map((r): Blocker => ({
    kind: 'rect',
    x0: r.x0 - 5,
    x1: r.x1,
    z0: r.z0 <= MAP.z0 ? r.z0 - 5 : r.z0,
    z1: r.z1 >= MAP.z1 ? r.z1 + 5 : r.z1,
  })),
  // V26-70: the east forest strip except "Đường vào trang trại", and the woods north / south of the east outskirts
  {
    kind: 'rect',
    x0: EAST_BARRIER.x0,
    x1: EAST_BARRIER.x1,
    z0: EAST_BARRIER.z0 - 5,
    z1: FARM_PATH.z0,
  },
  {
    kind: 'rect',
    x0: EAST_BARRIER.x0,
    x1: EAST_BARRIER.x1,
    z0: FARM_PATH.z1,
    z1: EAST_BARRIER.z1 + 5,
  },
  // (grown outwards only — beyond the map's edge —, never into the zone; V26-107: nor into the valley or the north)
  ...EAST_WOODS.map((r): Blocker => ({
    kind: 'rect',
    x0: r.x0,
    x1: r.x1 >= MAP.x1 ? r.x1 + 5 : r.x1,
    z0: r.z0 <= MAP.z0 ? r.z0 - 5 : r.z0,
    z1: r.z1 >= MAP.z1 ? r.z1 + 5 : r.z1,
  })),
  // V26-107: the mountains' foot, the village's houses, plots, stacks, bamboo, wheel and jetty (the river: the walk grid)
  ...northBlockers(),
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
  // V26-69: the civic places' buildings, vehicles, equipment, posts and fences
  ...CIVIC_LAYOUTS.flatMap((c): Blocker[] => [
    ...c.boxes.map((b) => rectOf(b.x, b.z, b.w + 0.06, b.d + 0.06)),
    ...c.discs.map((d): Blocker => ({ kind: 'disc', x: d.x, z: d.z, r: d.r + 0.04 })),
    ...c.fences.map((f): Blocker => ({ kind: 'seg', ...f, half: 0.06 })),
  ]),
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
  // V26-76: the posts of the covered walk round the park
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
 * `Math.hypot(dx, dz) <= r`, answered from the sum of squares (perf plan P1-4): that sum is within a few ulps of
 * hypot², so only a point within 1e-12 (relative) of the edge asks `Math.hypot` — the answer is always the one
 * `Math.hypot` gives, without its cost on every cell. `lo` / `hi` = r² (1 ∓ 1e-12) from `hypotBounds`.
 */
const insideHypot = (dx: number, dz: number, r: number, lo: number, hi: number): boolean => {
  const d2 = dx * dx + dz * dz;
  if (d2 < lo) return true;
  if (d2 > hi) return false;
  return Math.hypot(dx, dz) <= r;
};
const hypotBounds = (r: number): [number, number] =>
  r < 0 ? [-1, -1] : [r * r * (1 - 1e-12), r * r * (1 + 1e-12)];

/**
 * Rasterises the walkable surface (V26-48): the ground inside the forest edge, minus the pond (but the bridge deck),
 * minus every blocker — each grown by the chibi's radius — and keeps only the cells connected to the start point, so a
 * yard shut in by houses is not walkable and every walkable cell can be reached.
 *
 * Perf plan P1-4 (V26-99): typed arrays only, each shape tested only over its own bounding box (rectangles filled row
 * by row), no closure or `Math.hypot` per cell, a scanline flood fill — the very same cells as the per-cell build it
 * replaced (`city.test.ts` keeps that build as the reference).
 */
function rasterWalkGrid(): WalkGrid {
  const n = Math.ceil((2 * WALK_EDGE) / CELL);
  const raw = new Uint8Array(n * n);
  const R = CHIBI_RADIUS;
  // every cell's centre, exactly as `cellCentre` gives it (centres grow with the index)
  const centre = new Float64Array(n);
  for (let i = 0; i < n; i++) centre[i] = cellCentre(i);
  const first = (lo: number): number => Math.max(0, toCell(lo));
  const last = (hi: number): number => Math.min(n - 1, toCell(hi));
  /** Sets the cells of the bounding box [x0, x1] × [z0, z1] whose centre lies in [a0, a1] × [b0, b1]. */
  const fillRect = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    a0: number,
    a1: number,
    b0: number,
    b1: number,
    value: 0 | 1,
  ) => {
    let i0 = first(x0);
    let i1 = last(x1);
    let j0 = first(z0);
    let j1 = last(z1);
    while (i0 <= i1 && !((centre[i0] ?? 0) >= a0)) i0++;
    while (i1 >= i0 && !((centre[i1] ?? 0) <= a1)) i1--;
    while (j0 <= j1 && !((centre[j0] ?? 0) >= b0)) j0++;
    while (j1 >= j0 && !((centre[j1] ?? 0) <= b1)) j1--;
    if (i0 > i1) return;
    for (let j = j0; j <= j1; j++) raw.fill(value, j * n + i0, j * n + i1 + 1);
  };
  /** Sets the cells of the bounding box whose centre is at most `r` from (cx, cz). */
  const fillDisc = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    cx: number,
    cz: number,
    r: number,
    value: 0 | 1,
  ) => {
    const i0 = first(x0);
    const i1 = last(x1);
    const j1 = last(z1);
    const [lo, hi] = hypotBounds(r);
    for (let j = first(z0); j <= j1; j++) {
      const dz = (centre[j] ?? 0) - cz;
      if (dz * dz > hi) continue;
      const row = j * n;
      for (let i = i0; i <= i1; i++)
        if (insideHypot((centre[i] ?? 0) - cx, dz, r, lo, hi)) raw[row + i] = value;
    }
  };
  /** Sets the cells of the bounding box whose centre is at most `r` from the segment (`segDistance`). */
  const fillSeg = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    s: Segment,
    r: number,
    value: 0 | 1,
  ) => {
    const i0 = first(x0);
    const i1 = last(x1);
    const j1 = last(z1);
    const { ax, az } = s;
    const dx = s.bx - ax;
    const dz = s.bz - az;
    const len2 = dx * dx + dz * dz;
    const [lo, hi] = hypotBounds(r);
    for (let j = first(z0); j <= j1; j++) {
      const z = centre[j] ?? 0;
      const row = j * n;
      for (let i = i0; i <= i1; i++) {
        const x = centre[i] ?? 0;
        const t = len2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / len2)) : 0;
        if (insideHypot(x - (ax + dx * t), z - (az + dz * t), r, lo, hi)) raw[row + i] = value;
      }
    }
  };
  // the ground inside the forest edge
  const gx0 = MAP.x0 + R;
  const gx1 = MAP.x1 - R;
  const gz0 = MAP.z0 + R;
  const gz1 = MAP.z1 - R;
  fillRect(gx0, gx1, gz0, gz1, -Infinity, Infinity, -Infinity, Infinity, 1);
  // the pond, then its bridge deck between the rails
  const pr = POND_BLOCK + R;
  fillDisc(POND.x - pr, POND.x + pr, POND.z - pr, POND.z + pr, POND.x, POND.z, pr, 0);
  const deck = BRIDGE_DECK_HALF - R;
  fillSeg(
    Math.min(BRIDGE_DECK.ax, BRIDGE_DECK.bx) - deck,
    Math.max(BRIDGE_DECK.ax, BRIDGE_DECK.bx) + deck,
    Math.min(BRIDGE_DECK.az, BRIDGE_DECK.bz) - deck,
    Math.max(BRIDGE_DECK.az, BRIDGE_DECK.bz) + deck,
    BRIDGE_DECK,
    deck,
    1,
  );
  // V26-107: the river's water, then the decks of its bridges between the rails
  for (const s of RIVER_WATER) {
    const r = s.half + R;
    fillSeg(
      Math.min(s.ax, s.bx) - r,
      Math.max(s.ax, s.bx) + r,
      Math.min(s.az, s.bz) - r,
      Math.max(s.az, s.bz) + r,
      s,
      r,
      0,
    );
  }
  for (const b of RIVER_BRIDGES) {
    const hw = b.half - R;
    const x0 = b.x - hw;
    const x1 = b.x + hw;
    const z0 = b.z - b.len;
    const z1 = b.z + b.len;
    fillRect(x0, x1, z0, z1, x0, x1, z0, z1, 1);
  }
  // every blocker, grown by the chibi's radius
  for (const b of BLOCKERS) {
    if (b.kind === 'disc')
      fillDisc(b.x - b.r - R, b.x + b.r + R, b.z - b.r - R, b.z + b.r + R, b.x, b.z, b.r + R, 0);
    else if (b.kind === 'rect')
      fillRect(b.x0 - R, b.x1 + R, b.z0 - R, b.z1 + R, b.x0 - R, b.x1 + R, b.z0 - R, b.z1 + R, 0);
    else
      fillSeg(
        Math.min(b.ax, b.bx) - b.half - R,
        Math.max(b.ax, b.bx) + b.half + R,
        Math.min(b.az, b.bz) - b.half - R,
        Math.max(b.az, b.bz) + b.half + R,
        b,
        b.half + R,
        0,
      );
  }
  // keep what the start point reaches (4-neighbour, like a walk without cutting corners): a scanline flood fill —
  // each run of a row is filled at once and seeds the runs of the rows above and below it
  const ok = new Uint8Array(n * n);
  const start = toCell(SPAWN.z) * n + toCell(SPAWN.x);
  if (!raw[start]) return { n, ok };
  const seeds: number[] = [start];
  const seedRow = (from: number, to: number) => {
    let inRun = false;
    for (let k = from; k <= to; k++) {
      const open = raw[k] === 1 && ok[k] === 0;
      if (open && !inRun) seeds.push(k);
      inRun = open;
    }
  };
  while (seeds.length > 0) {
    const c = seeds.pop() ?? 0;
    if (ok[c]) continue;
    const row = c - (c % n);
    let l = c;
    while (l > row && raw[l - 1] && !ok[l - 1]) l--;
    let r = c;
    while (r < row + n - 1 && raw[r + 1] && !ok[r + 1]) r++;
    ok.fill(1, l, r + 1);
    // seed every run of open, unseen cells just above and just below [l, r]
    if (row >= n) seedRow(l - n, r - n);
    if (row + n < n * n) seedRow(l + n, r + n);
  }
  return { n, ok };
}

let walkGrid: WalkGrid | undefined;

/**
 * The walk grid of the map (V26-48), built once per process and shared by every caller — the web map and the API's
 * city hub — since the town layout is fixed for the life of the code (perf plan P1-4). Callers only read it.
 * `fresh` builds a new one (tests, benchmarks).
 */
export function buildWalkGrid(options: { fresh?: boolean } = {}): WalkGrid {
  if (options.fresh) return rasterWalkGrid();
  return (walkGrid ??= rasterWalkGrid());
}

export function isWalkable(g: WalkGrid, x: number, z: number): boolean {
  const i = toCell(x);
  const j = toCell(z);
  return i >= 0 && j >= 0 && i < g.n && j < g.n && g.ok[j * g.n + i] === 1;
}

/** The walkable point closest to (x, z) — the point itself when it is walkable (AC-12.5). */
export function nearestWalkable(g: WalkGrid, x: number, z: number): { x: number; z: number } {
  // a point that is not a number (a ray missing the ground) has no nearest point: the start point
  if (!Number.isFinite(x) || !Number.isFinite(z)) return { x: SPAWN.x, z: SPAWN.z };
  if (isWalkable(g, x, z)) return { x, z };
  const ci = Math.min(g.n - 1, Math.max(0, toCell(x)));
  const cj = Math.min(g.n - 1, Math.max(0, toCell(z)));
  let best: { x: number; z: number } | null = null;
  let bestD = Infinity;
  for (let r = 0; r < g.n; r++) {
    if (best && (r - 1) * CELL > bestD) break;
    for (let dj = -r; dj <= r; dj++) {
      // only the ring's own cells (8 r of them): scanning the whole square each ring made a point far from the walkable
      // ground cost O(r³) — up to seconds on the main thread (QA run 2026-12-03-1107)
      const edgeRow = dj === -r || dj === r;
      for (let di = -r; di <= r; di += edgeRow || r === 0 ? 1 : 2 * r) {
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

/**
 * Search buffers of a grid, made once and reused by every search on it (a whole-map grid has ~650 000 cells). A cell's
 * `gScore` / `came` / `closed` belong to the current search only while its `stamp` equals the search's generation, so a
 * search never clears the ~6 MB of buffers (perf plan P3-6): an unstamped cell reads as unseen (∞, no parent, open).
 */
const searchBuffers = new WeakMap<
  WalkGrid,
  { gScore: Float32Array; came: Int32Array; closed: Uint8Array; stamp: Uint32Array; gen: number }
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
      stamp: new Uint32Array(n * n),
      gen: 0,
    };
    searchBuffers.set(g, buf);
  }
  const { gScore, came, closed, stamp } = buf;
  if (buf.gen >= 0xffffffff) {
    // after 4 billion searches the stamps wrap: start over from clean buffers once
    stamp.fill(0);
    buf.gen = 0;
  }
  const gen = ++buf.gen;
  const seen = (c: number) => stamp[c] === gen;
  /** First touch of a cell in this search: its stale values from an earlier search are reset. */
  const touch = (c: number) => {
    if (stamp[c] === gen) return;
    stamp[c] = gen;
    gScore[c] = Infinity;
    came[c] = -1;
    closed[c] = 0;
  };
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
  touch(start);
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
        if (!ok[nc]) continue;
        touch(nc);
        if (closed[nc]) continue;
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
  if (!seen(goal) || came[goal] === -1) return { points: [a], length: 0, grid: 0 };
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

/**
 * Walking speed of every chibi (map units / s): the plaza → the farthest door of #1 – #7 takes about 5 s, the outskirts
 * doors ≤ 14.5 s of their 15 s (019 AC-12.7, 022 AC-23.6 — 019 TC-069 measured 15.1 s at 4.6).
 */
export const WALK_SPEED = 4.8;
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
  // V26-69: the 7 topic buildings (rows under "Giao tiếp", which only opens them) and "Nhà sinh hoạt cộng đồng"
  'conv1',
  'conv2',
  'conv3',
  'conv4',
  'conv5',
  'conv6',
  'conv7',
  'community',
  // V26-70: the dairy farm (its barn's door)
  'farm',
  // V26-90: "Công viên" — the group row of the park's three places (walks to the plaza when asked directly)
  'park',
] as const;
export type DestinationId = (typeof DESTINATION_IDS)[number];

/**
 * Where the chibi walks for a destination (§7): the middle of the lot's arched gate, the shop's door point, the start
 * point on the plaza, the middle of the bridge deck, the walkable point nearest the gazebo's centre.
 */
export function destinationPoint(g: WalkGrid, id: DestinationId): CityPoint {
  if (id === 'store') return { ...ITEM_PLANS.store.door };
  if (id === 'lucky') return { ...ITEM_PLANS.lucky.door };
  if (
    id === 'airport' ||
    id === 'station' ||
    id === 'temple' ||
    id === 'community' ||
    id === 'farm' ||
    id.startsWith('conv')
  )
    return { ...ITEM_PLANS[id as CityItemId].door };
  // V26-69: Phố giao tiếp is gone — 'talk' (a stored 023 mission's "Đi tới") walks to the first topic counted, Khách sạn
  if (id === 'talk') return { ...ITEM_PLANS.conv2.door };
  if (id === 'plaza' || id === 'park') return { x: SPAWN.x, z: SPAWN.z };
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

/* (the request schemas — zod — are in `city-api.ts`: this module loads without zod, V26-99) */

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
      /** AC-8.6 (V26-97 Q3): closed because the invitee blocked this inviter — close it without any line. */
      quiet?: true;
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
