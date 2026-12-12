/**
 * The S26 town (019 §7 "Bản đồ thành phố", V26-45, V26-47, V26-48): streets with kerbs and zebra crossings, the central
 * park (plaza and tiered fountain, promenades, ring path, pond with a wooden bridge, gazebo, flower gardens, three kinds
 * of trees, hedges, benches, lamps), the Khu trò chơi lot (courtyard, fence, arched gate with its signboard, bunting,
 * balloons; the carousel is animated by the scene), rows of houses in nine styles, the meadow with its trees and the
 * forest belt around the whole map. Where houses, trees, beds, hedges, fences and furniture stand comes from
 * `@sat/shared` (`TOWN_DECOR`) — the same plan the walk grid keeps clear of. Static primitives into the batch builder;
 * lazy chunk with `city-scene.ts`.
 */
import {
  CanvasTexture,
  CircleGeometry,
  type Material,
  Matrix4,
  Mesh,
  Quaternion,
  RingGeometry,
  SRGBColorSpace,
  type Texture,
  TorusGeometry,
  Vector3,
} from 'three';
import {
  AIRSIDE,
  allFurniture,
  APRON,
  BARRIER,
  BRIDGE_ANGLE,
  CAR_PARK,
  CROSSING,
  CROSSING_POSTS,
  OUT_ROAD,
  OUT_ROAD_X,
  OUT_ROAD_Z,
  RUNWAY,
  SIGNALS,
  TAXIWAY,
  TRACKS,
  TRACK_XS,
  BRIDGE_HALF_LENGTH,
  BRIDGE_MID,
  CAROUSEL,
  CORE,
  FOREST_DEPTH,
  FOUNTAIN_R,
  GAZEBO,
  ITEM_PLANS,
  LOT,
  LOT_COURT,
  LOT_GATE,
  MAP,
  PARK_IN,
  PARK_PATHS,
  PLAZA,
  POND,
  ROAD_HALF,
  STREET_HALF,
  STREET_SEGMENTS,
  TOWN,
  TOWN_BLOCKS,
  TOWN_DECOR,
  X_STREETS,
  Z_STREETS,
  seeded,
  type Rect,
  type TreePlan,
  TEMPLE_PATH,
  WEST_BARRIER,
  WEST_WOODS,
  EAST_BARRIER,
  EAST_WOODS,
  FARM_PATH,
  NORTH_BARRIER,
  NORTH_LANE,
  RIVER_BRIDGES,
} from '@sat/shared';
import {
  type Builder,
  type Palette,
  type PaletteKey,
  bench,
  cherry,
  unitBox,
  unitCyl,
  unitCone,
  flowerBed,
  hedge,
  lamp,
  pine,
  planter,
  styledHouse,
  tex,
  template,
  tree,
} from './city-art';
import {
  RIVER_DECK_Y,
  buildRiverSteps,
  nearRiver,
  riverWaterMeshes,
  terrainAt,
} from './city-river';

export interface TownInfo {
  /** A roof top of a decorative house in the core (QA spot for AC-12.5). */
  roof: Vector3;
}

const within = (r: Rect, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;

/** Height of the ground a tree or a bench stands on: the blocks' paving and lawns in the town, the meadow outside. */
const standY = (x: number, z: number) => (within(TOWN, x, z) ? 0.075 : 0);

function drawTree(b: Builder, t: TreePlan, rng: () => number): void {
  const y = standY(t.x, t.z);
  if (t.kind === 'pine') pine(b, t.x, t.z, t.s, y);
  else if (t.kind === 'cherry') cherry(b, t.x, t.z, t.s, rng, y);
  else tree(b, t.x, t.z, t.s, rng, y);
}

/**
 * Draws the static town into `b`, step by step (V26-99 P1-2): the scene gives the main thread back at each `yield`.
 */
export function* buildTownSteps(b: Builder): Generator<void, TownInfo> {
  const rng = seeded(4511);
  // the forest floor under everything, the meadow inside the forest edge, the cobbled carriageways of the town
  b.box('pine', 0, -0.08, 0, 1400, 0.1, 1400, 0, 0);
  b.box(
    tex('grass2', 'grass'),
    (MAP.x0 + MAP.x1) / 2,
    -0.012,
    (MAP.z0 + MAP.z1) / 2,
    MAP.x1 - MAP.x0,
    0.002,
    MAP.z1 - MAP.z0,
    0,
    0.25,
  );
  const tw = TOWN.x1 - TOWN.x0;
  const td = TOWN.z1 - TOWN.z0;
  b.box(
    tex('cobble', 'cobble'),
    (TOWN.x0 + TOWN.x1) / 2,
    0,
    (TOWN.z0 + TOWN.z1) / 2,
    tw,
    0.002,
    td,
    0,
    0.5,
  );
  // every block: a kerb slab with paving on top (= the sidewalks)
  for (const { r, kind } of TOWN_BLOCKS) {
    const x0 = r.x0 + ROAD_HALF;
    const x1 = r.x1 - ROAD_HALF;
    const z0 = r.z0 + ROAD_HALF;
    const z1 = r.z1 - ROAD_HALF;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    b.box('kerb', cx, 0.035, cz, x1 - x0, 0.07, z1 - z0);
    b.box(tex('paving', 'paving'), cx, 0.0705, cz, x1 - x0 - 0.08, 0.001, z1 - z0 - 0.08, 0, 0.55);
    // back yards of the house blocks
    if (kind === 'houses')
      b.box(tex('grass', 'grass'), cx, 0.074, cz, x1 - x0 - 1.8, 0.004, z1 - z0 - 1.8, 0, 0.4);
  }
  yield;
  crossings(b);
  yield;
  park(b);
  yield;
  lot(b);
  yield;
  // the shared plan: hedges, flower beds, trees, lamps, benches and planters (the walk keeps clear of all of them)
  for (const h of TOWN_DECOR.hedges) hedge(b, h.x, h.z, h.w, h.d);
  for (const bed of TOWN_DECOR.beds) flowerBed(b, bed.x, bed.z, bed.r, rng);
  yield;
  for (const t of TOWN_DECOR.trees) drawTree(b, t, rng);
  yield;
  for (const f of allFurniture()) {
    const y = f.y ?? 0.07;
    if (f.kind === 'lamp') lamp(b, f.x, f.z, y);
    else if (f.kind === 'bench') bench(b, f.x, f.z, f.ry, y);
    else if (f.kind === 'sign') roadSign(b, f.x, f.z, f.ry, f.sign ?? 'stop', y);
    else if (f.kind === 'signal') trafficLight(b, f.x, f.z, f.ry, y);
    else planter(b, f.x, f.z, rng, y);
  }
  yield;
  const roof = houses(b, rng);
  yield;
  // 022 V26-57: the outskirts beyond the barrier forest (the complexes themselves are items)
  outskirts(b);
  yield;
  westOutskirts(b);
  yield;
  eastOutskirts(b);
  yield;
  northOutskirts(b);
  yield;
  // V26-107: the mountains in the north-west corner, the river and the riverside village of the north outskirts
  yield* buildRiverSteps(b);
  yield;
  forest(b);
  return { roof };
}

/* ---------- V26-76: road signs, traffic lights, the covered walk round the park ---------- */

/** A plate in the plane of the pole's face (local +z), turned by ry, at height y. */
function plate(
  b: Builder,
  x: number,
  z: number,
  ry: number,
  y: number,
  draw: (pb: Builder) => void,
): void {
  b.push(x, y, z, ry);
  draw(b);
  b.pop();
}

/** A road sign on a grey pole: stop, pedestrian crossing, speed limit, one way, no parking (Vietnamese road signs). */
function roadSign(
  b: Builder,
  x: number,
  z: number,
  ry: number,
  kind: 'stop' | 'walk' | 'limit' | 'oneway' | 'noparking',
  y: number,
): void {
  b.cyl('stone', x, y, z, 0.07, 0.06, 8);
  b.cyl('kerb', x, y, z, 0.035, 1.75, 8);
  plate(b, x, z, ry, y + 1.5, (p) => {
    const f = 0.05;
    if (kind === 'stop') {
      p.add(
        'brand',
        unitCyl(8),
        new Matrix4().compose(
          new Vector3(0, 0, f),
          new Quaternion()
            .setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2)
            .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 8)),
          new Vector3(0.3, 0.03, 0.3),
        ),
      );
      p.box('frame', 0, 0, f + 0.02, 0.36, 0.08, 0.01);
    } else if (kind === 'walk') {
      p.box('cyan', 0, 0, f, 0.52, 0.52, 0.03);
      p.tri(
        'frame',
        new Vector3(-0.2, -0.17, f + 0.02),
        new Vector3(0.2, -0.17, f + 0.02),
        new Vector3(0, 0.2, f + 0.02),
      );
      p.sphere('post', 0, 0.02, f + 0.025, 0.035, 0.035, 0.01, 6);
      p.box('post', 0, -0.08, f + 0.025, 0.03, 0.12, 0.01);
    } else if (kind === 'limit' || kind === 'noparking') {
      p.add(
        'brand',
        unitCyl(24),
        new Matrix4().compose(
          new Vector3(0, 0, f),
          new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2),
          new Vector3(0.28, 0.03, 0.28),
        ),
      );
      p.add(
        kind === 'limit' ? 'frame' : 'cyan',
        unitCyl(24),
        new Matrix4().compose(
          new Vector3(0, 0, f + 0.017),
          new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2),
          new Vector3(0.21, 0.005, 0.21),
        ),
      );
      if (kind === 'limit') {
        // "30": two dark digits drawn with bars
        for (const [dx, dy, w, h] of [
          [-0.07, 0.08, 0.09, 0.025],
          [-0.07, 0, 0.09, 0.025],
          [-0.07, -0.08, 0.09, 0.025],
          [-0.03, 0, 0.025, 0.18],
          [0.07, 0.08, 0.09, 0.025],
          [0.07, -0.08, 0.09, 0.025],
          [0.03, 0, 0.025, 0.18],
          [0.11, 0, 0.025, 0.18],
        ] as const)
          p.box('post', dx, dy, f + 0.024, w, h, 0.005);
      } else {
        p.add(
          'brand',
          unitBox(),
          new Matrix4().compose(
            new Vector3(0, 0, f + 0.024),
            new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 4),
            new Vector3(0.4, 0.04, 0.005),
          ),
        );
      }
    } else {
      p.box('cyan', 0, 0, f, 0.6, 0.3, 0.03);
      p.box('frame', -0.06, 0, f + 0.02, 0.34, 0.06, 0.01);
      p.tri(
        'frame',
        new Vector3(0.11, 0.1, f + 0.02),
        new Vector3(0.11, -0.1, f + 0.02),
        new Vector3(0.24, 0, f + 0.02),
      );
    }
  });
}

/** A traffic light: a dark pole, an arm over the carriageway's edge, the head with red, amber and green. */
function trafficLight(b: Builder, x: number, z: number, ry: number, y: number): void {
  b.cyl('stone', x, y, z, 0.08, 0.06, 8);
  b.cyl('post', x, y, z, 0.045, 2.3, 8);
  plate(b, x, z, ry, y, (p) => {
    p.box('post', 0, 1.15, 0.12, 0.22, 0.62, 0.14);
    p.box('post', 0, 1.15, 0.2, 0.28, 0.68, 0.02);
    for (const [k, c] of [
      [0, 'brand'],
      [1, 'flower2'],
      [2, 'leaf2'],
    ] as const)
      p.add(
        `flat:${c}`,
        unitCyl(12),
        new Matrix4().compose(
          new Vector3(0, 1.35 - k * 0.19, 0.2),
          new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2),
          new Vector3(0.06, 0.02, 0.06),
        ),
      );
    p.box('post', 0, 2.25, 0.4, 0.06, 0.06, 0.8);
    p.box('post', 0, 2.05, 0.75, 0.16, 0.4, 0.12);
    for (let k = 0; k < 3; k++)
      p.box(k === 2 ? 'flat:leaf2' : 'post', 0, 2.17 - k * 0.12, 0.82, 0.07, 0.07, 0.01);
  });
}

/** Zebra crossings on every approach of the core's street crossings. */
function crossings(b: Builder): void {
  const has = (axis: 'x' | 'z', at: number, along: number) =>
    STREET_SEGMENTS.some((s) => s.axis === axis && s.at === at && along > s.from && along < s.to);
  for (const jx of X_STREETS)
    for (const jz of Z_STREETS) {
      if (!within(CORE, jx, jz)) continue;
      for (const s of [-1, 1]) {
        const ax = jx + s * (STREET_HALF + 0.55);
        const az = jz + s * (STREET_HALF + 0.55);
        if (has('z', jz, ax) && has('x', jx, jz))
          for (let k = -2; k <= 2; k++)
            b.box('crossing', ax, 0.004, jz + k * 0.38, 0.8, 0.004, 0.2);
        if (has('x', jx, az) && has('z', jz, jx))
          for (let k = -2; k <= 2; k++)
            b.box('crossing', jx + k * 0.38, 0.004, az, 0.2, 0.004, 0.8);
      }
    }
}

/* ---------- the forest belt around the map (V26-48) ---------- */

/**
 * A dense belt of cheap trees just beyond the forest edge (`FOREST_DEPTH` deep), thinning out over the dark forest floor
 * beyond so that no corner of the window shows bare ground at the smallest zoom.
 */
/**
 * V26-107: the railway's cutting through the barrier forest and the outer belt — no tree on or beside the tracks there,
 * so the whole line stays in view at the smallest zoom (022 NFR-17: ≥ 40 px at 360×640 on the map grown north); the
 * last stretch of the tracks still runs in under the belt's trees.
 */
export const RAIL_CUT: Rect = {
  x0: TRACKS.x0 - 2.4,
  x1: TRACKS.x1 + 1.6,
  z0: TRACKS.z0 - 0.8,
  z1: TRACKS.z1 - 1.5,
};
const inRailCut = (x: number, z: number) =>
  x >= RAIL_CUT.x0 && x <= RAIL_CUT.x1 && z >= RAIL_CUT.z0 && z <= RAIL_CUT.z1;

function forest(b: Builder): void {
  const rng = seeded(9091);
  const outside = (x: number, z: number, m: number) =>
    x < MAP.x0 - m || x > MAP.x1 + m || z < MAP.z0 - m || z > MAP.z1 + m;
  const plant = (x: number, z: number, s: number) => {
    // V26-107: never in the river (its banks stay open through the belt); round the north-west corner the tree stands on
    // the mountains' slope (bare high up, never hiding the map from the phones' near side)
    if (nearRiver(x, z, 2.2)) return;
    // the rail cutting: no tree, but its 2 draws are spent so the rest of the belt keeps its trees (QA TC-159)
    if (inRailCut(x, z)) {
      rng();
      rng();
      return;
    }
    const m = terrainAt(x, z);
    const y = m.h;
    if (y > 11 || y + 2.7 * s > m.cap) return;
    if (rng() < 0.55) {
      b.cyl('trunk', x, y - 0.01, z, 0.09 * s, 0.4 * s, 5);
      b.cone(rng() < 0.5 ? 'pine' : 'hedge', x, y + 0.3 * s, z, 0.75 * s, 1.3 * s, 6);
      b.cone('pine', x, y + 1.05 * s, z, 0.52 * s, 1.05 * s, 6);
    } else {
      b.cyl('trunk', x, y - 0.01, z, 0.1 * s, 0.75 * s, 5);
      b.sphere(rng() < 0.4 ? 'leaf2' : 'hedge', x, y + 1.15 * s, z, 0.78 * s, 0.7 * s, 0.78 * s, 6);
    }
  };
  // dense rows in the belt, jittered
  const step = 1.55;
  const reach = FOREST_DEPTH + 18;
  for (let x = MAP.x0 - reach; x <= MAP.x1 + reach; x += step)
    for (let z = MAP.z0 - reach; z <= MAP.z1 + reach; z += step) {
      const px = x + (rng() - 0.5) * step * 0.8;
      const pz = z + (rng() - 0.5) * step * 0.8;
      if (!outside(px, pz, 0.6)) continue;
      const deep = !outside(px, pz, FOREST_DEPTH);
      // the belt itself is dense; beyond it one tree in four
      if (!deep && rng() > 0.22) continue;
      plant(px, pz, 1.05 + rng() * 0.6);
    }
}

/* ---------- 024 V26-67: the west forest strip, the woods around the west outskirts, "Đường lên chùa" ---------- */

function westOutskirts(b: Builder): void {
  const rng = seeded(2667);
  const step = 1.5;
  const r = TEMPLE_PATH;
  const dense = (area: Rect, keep: (x: number, z: number) => boolean) => {
    for (let x = area.x0 + 0.5; x <= area.x1 - 0.4; x += step)
      for (let z = area.z0 + 0.5; z <= area.z1 - 0.4; z += step) {
        const px = x + (rng() - 0.5) * step * 0.7;
        const pz = z + (rng() - 0.5) * step * 0.8;
        if (!keep(px, pz)) continue;
        belt(b, rng, px, pz, 1.0 + rng() * 0.6);
      }
  };
  // the strip: dense over its whole length, clear of the path corridor
  dense(WEST_BARRIER, (_x, z) => z < r.z0 - 0.8 || z > r.z1 + 0.8);
  // the woods north and south of the zone and the strip: the dark forest floor, dense trees near the walkable ground,
  // then thinning out like the belt beyond the map
  const floor = (r: Rect) =>
    b.box('pine', (r.x0 + r.x1) / 2, -0.008, (r.z0 + r.z1) / 2, r.x1 - r.x0, 0.004, r.z1 - r.z0);
  floor({ ...WEST_BARRIER, z1: r.z0 - 0.4 });
  floor({ ...WEST_BARRIER, z0: r.z1 + 0.4 });
  for (const w of WEST_WOODS) {
    floor(w);
    const edge = w.z1 <= 0 ? w.z1 : w.z0;
    dense(w, (x, z) => Math.abs(z - edge) < 9 || x > WEST_BARRIER.x0 - 6 || rng() < 0.6);
  }
  // "Đường lên chùa": stone flags from the town's west edge across the meadow and the strip to the gate, kerbs both sides
  const cx = (r.x0 + r.x1) / 2;
  const cz = (r.z0 + r.z1) / 2;
  const len = r.x1 - r.x0;
  b.box(tex('stone', 'paving'), cx, 0.02, cz, len, 0.004, r.z1 - r.z0, 0, 0.55);
  for (const s of [-1, 1]) b.box('kerb', cx, 0.03, cz + (s * (r.z1 - r.z0)) / 2, len, 0.06, 0.08);
  // a few stone lanterns along it in the forest strip
  for (let x = WEST_BARRIER.x0 + 1.2; x < WEST_BARRIER.x1; x += 2.6)
    for (const s of [-1, 1]) {
      const z = cz + (s * (r.z1 - r.z0 + 0.5)) / 2;
      b.box('stone', x, 0.08, z, 0.2, 0.16, 0.2);
      b.cyl('stone', x, 0.16, z, 0.045, 0.3, 6);
      b.box('lamp', x, 0.52, z, 0.15, 0.14, 0.15);
      b.cone('stone', x, 0.6, z, 0.17, 0.14, 4, Math.PI / 4);
    }
}

/* ---------- V26-70: the east forest strip, the woods around the east outskirts, "Đường vào trang trại" ---------- */

function eastOutskirts(b: Builder): void {
  const rng = seeded(2670);
  const step = 1.5;
  const r = FARM_PATH;
  const dense = (area: Rect, keep: (x: number, z: number) => boolean) => {
    for (let x = area.x0 + 0.5; x <= area.x1 - 0.4; x += step)
      for (let z = area.z0 + 0.5; z <= area.z1 - 0.4; z += step) {
        const px = x + (rng() - 0.5) * step * 0.7;
        const pz = z + (rng() - 0.5) * step * 0.8;
        if (!keep(px, pz)) continue;
        belt(b, rng, px, pz, 1.0 + rng() * 0.6);
      }
  };
  const floor = (f: Rect) =>
    b.box('pine', (f.x0 + f.x1) / 2, -0.008, (f.z0 + f.z1) / 2, f.x1 - f.x0, 0.004, f.z1 - f.z0);
  // the strip: dense over its whole length, clear of the lane's corridor
  dense(EAST_BARRIER, (_x, z) => z < r.z0 - 0.8 || z > r.z1 + 0.8);
  floor({ ...EAST_BARRIER, z1: r.z0 - 0.4 });
  floor({ ...EAST_BARRIER, z0: r.z1 + 0.4 });
  for (const w of EAST_WOODS) {
    floor(w);
    const edge = w.z1 <= 0 ? w.z1 : w.z0;
    dense(w, (x, z) => Math.abs(z - edge) < 9 || x < EAST_BARRIER.x1 + 6 || rng() < 0.6);
  }
  // "Đường vào trang trại": a packed-earth country lane with a grass strip in the middle
  const cx = (r.x0 + r.x1) / 2;
  const cz = (r.z0 + r.z1) / 2;
  const len = r.x1 - r.x0;
  b.box(tex('earth', 'grass'), cx, 0.008, cz, len, 0.004, r.z1 - r.z0, 0, 0.5);
  b.box(tex('grass', 'grass'), cx, 0.012, cz, len, 0.002, 0.35, 0, 0.4);
}

/* ---------- V26-107: the north forest strip and the village lane ---------- */

function northOutskirts(b: Builder): void {
  const rng = seeded(2707);
  const step = 1.5;
  const r = NORTH_LANE;
  // the strip: dense over its whole length, clear of the lane's corridor, on the dark forest floor
  for (let x = NORTH_BARRIER.x0 + 0.5; x <= NORTH_BARRIER.x1 - 0.4; x += step)
    for (let z = NORTH_BARRIER.z0 + 0.5; z <= NORTH_BARRIER.z1 - 0.4; z += step) {
      const px = x + (rng() - 0.5) * step * 0.8;
      const pz = z + (rng() - 0.5) * step * 0.7;
      if (px > r.x0 - 0.8 && px < r.x1 + 0.8) continue;
      belt(b, rng, px, pz, 1.0 + rng() * 0.6);
    }
  const floor = (f: Rect) =>
    b.box('pine', (f.x0 + f.x1) / 2, -0.008, (f.z0 + f.z1) / 2, f.x1 - f.x0, 0.004, f.z1 - f.z0);
  floor({ ...NORTH_BARRIER, x1: r.x0 - 0.4 });
  floor({ ...NORTH_BARRIER, x0: r.x1 + 0.4 });
  // the village lane: packed earth with a grass strip in the middle, from the town's edge to its bridge
  const cx = (r.x0 + r.x1) / 2;
  const cz = (r.z0 + r.z1) / 2;
  const len = r.z1 - r.z0;
  b.box(tex('earth', 'grass'), cx, 0.008, cz, r.x1 - r.x0, 0.004, len, 0, 0.5);
  b.box(tex('grass', 'grass'), cx, 0.012, cz, 0.35, 0.002, len, 0, 0.4);
}

/* ---------- 022 V26-57: the outskirts — barrier forest, roads, railway, airside (statics; REQ-23) ---------- */

/** A cheap forest tree (the belt's style). */
function belt(b: Builder, rng: () => number, x: number, z: number, s: number): void {
  if (rng() < 0.55) {
    b.cyl('trunk', x, -0.01, z, 0.09 * s, 0.4 * s, 5);
    b.cone(rng() < 0.5 ? 'pine' : 'hedge', x, 0.3 * s, z, 0.75 * s, 1.3 * s, 6);
    b.cone('pine', x, 1.05 * s, z, 0.52 * s, 1.05 * s, 6);
  } else {
    b.cyl('trunk', x, -0.01, z, 0.1 * s, 0.75 * s, 5);
    b.sphere(rng() < 0.4 ? 'leaf2' : 'hedge', x, 1.15 * s, z, 0.78 * s, 0.7 * s, 0.78 * s, 6);
  }
}

/** A road with sidewalks drawn flush with the grass (the chibi walks at ground level outside the town). */
function road(b: Builder, axis: 'x' | 'z', at: number, from: number, to: number): void {
  const len = to - from;
  const mid = (from + to) / 2;
  const put = (key: string, off: number, w: number, y: number, h: number, uv = 0) => {
    if (axis === 'z') b.box(key, mid, y, at + off, len, h, w, 0, uv);
    else b.box(key, at + off, y, mid, w, h, len, 0, uv);
  };
  put('kerb', 0, STREET_HALF * 2, 0.008, 0.016);
  put(
    tex('paving', 'paving'),
    -(ROAD_HALF + (STREET_HALF - ROAD_HALF) / 2),
    STREET_HALF - ROAD_HALF - 0.04,
    0.017,
    0.002,
    0.55,
  );
  put(
    tex('paving', 'paving'),
    ROAD_HALF + (STREET_HALF - ROAD_HALF) / 2,
    STREET_HALF - ROAD_HALF - 0.04,
    0.017,
    0.002,
    0.55,
  );
  put(tex('cobble', 'cobble'), 0, ROAD_HALF * 2, 0.012, 0.002, 0.5);
}

function outskirts(b: Builder): void {
  const rng = seeded(2657);
  // the barrier forest: dense jittered rows over the old belt, clear of the road corridor
  const step = 1.5;
  for (let x = BARRIER.x0 - 6; x <= BARRIER.x1 + 6; x += step)
    for (let z = BARRIER.z0 + 0.6; z <= BARRIER.z1 - 0.4; z += step) {
      const px = x + (rng() - 0.5) * step * 0.8;
      const pz = z + (rng() - 0.5) * step * 0.7;
      if (Math.abs(px - OUT_ROAD_X) < STREET_HALF + 0.9) continue;
      if (inRailCut(px, pz)) {
        // V26-107 rail cutting: no tree, but the tree's 3 draws (size + `belt`) are spent so every other tree of the
        // barrier stays where it stood (a tap there lands on the same canopies, QA 022 TC-159)
        rng();
        rng();
        rng();
        continue;
      }
      belt(b, rng, px, pz, 1.0 + rng() * 0.6);
    }
  // "Đường ra ngoại ô" from the town's edge through the barrier, then the forecourt road with its car park
  road(b, 'x', OUT_ROAD_X, TOWN.z1 - 0.2, OUT_ROAD.z1);
  road(b, 'z', OUT_ROAD_Z, OUT_ROAD.x0, OUT_ROAD.x1);
  b.box(
    tex('paving', 'paving'),
    (CAR_PARK.x0 + CAR_PARK.x1) / 2,
    0.018,
    OUT_ROAD_Z,
    CAR_PARK.x1 - CAR_PARK.x0,
    0.004,
    STREET_HALF * 2,
    0,
    0.55,
  );
  for (let i = 0; i < 4; i++)
    b.box('crossing', CAR_PARK.x0 + 0.8 + i * 1.2, 0.022, OUT_ROAD_Z + 0.9, 0.08, 0.004, 1.6);
  // the drop-off lane in front of the terminal and the forecourt of the station
  for (const id of ['airport', 'station'] as const) {
    const p = ITEM_PLANS[id];
    b.box(tex('paving', 'paving'), p.x, 0.018, p.z + p.d / 2 + 0.2, p.w + 0.6, 0.004, 0.5, 0, 0.55);
  }
  const t = ITEM_PLANS.airport;
  for (let i = 0; i < 9; i++)
    b.box('crossing', t.x - 6 + i * 1.5, 0.022, OUT_ROAD.z0 + 0.95, 0.9, 0.004, 0.08);
  b.box('gold', t.door.x + 2.2, 0.022, OUT_ROAD.z0 + 0.5, 0.8, 0.004, 0.08);
  // the railway: ballast, sleepers and rails of two tracks into both forests, crossed by the road at the level crossing
  for (const tx of TRACK_XS) {
    const zm = (TRACKS.z0 + TRACKS.z1) / 2;
    b.box('stone', tx, 0.012, zm, 1.5, 0.024, TRACKS.z1 - TRACKS.z0);
    for (let z = TRACKS.z0 + 0.3; z < TRACKS.z1; z += 0.62) {
      if (z > CROSSING.z0 && z < CROSSING.z1) continue;
      b.box('timber', tx, 0.038, z, 1.25, 0.03, 0.2);
    }
    for (const s of [-1, 1])
      b.box('post', tx + s * 0.42, 0.075, zm, 0.07, 0.05, TRACKS.z1 - TRACKS.z0);
    // V26-107: a timber buffer stop where the line ends in the barrier forest's cutting
    b.box('timber', tx, 0.3, TRACKS.z0 + 0.2, 1.1, 0.24, 0.26);
    for (const s of [-1, 1]) b.box('post', tx + s * 0.42, 0.2, TRACKS.z0 + 0.42, 0.1, 0.4, 0.1);
  }
  b.box(
    tex('cobble', 'cobble'),
    (CROSSING.x0 + CROSSING.x1) / 2,
    0.04,
    OUT_ROAD_Z,
    CROSSING.x1 - CROSSING.x0,
    0.03,
    ROAD_HALF * 2,
    0,
    0.5,
  );
  // the level crossing: a post with the X sign and a raised (open) striped barrier on each side of the road
  for (const g of CROSSING_POSTS) {
    b.cyl('post', g.x, 0, g.z, 0.05, 1.4, 8);
    b.box('frame', g.x, 1.2, g.z, 0.06, 0.08, 0.7);
    for (let i = 0; i < 4; i++)
      b.box(i % 2 ? 'frame' : 'brand', g.x, 1.45 + i * 0.5, g.z, 0.06, 0.5, 0.07);
    b.cyl('post', g.x, 0, g.z + 0.5, 0.03, 2.2, 6);
    for (const r of [0.78, -0.78]) {
      const m = new Matrix4().compose(
        new Vector3(g.x, 2.0, g.z + 0.5),
        new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), r),
        new Vector3(0.04, 0.08, 0.7),
      );
      b.add('brand', unitBox(), m);
    }
  }
  // the signals: a post with a head of two steady lamps
  for (const g of SIGNALS) {
    b.cyl('post', g.x, 0, g.z, 0.045, 2.0, 8);
    b.box('post', g.x, 1.75, g.z, 0.26, 0.6, 0.18);
    b.sphere('leaf', g.x, 1.6, g.z + 0.1, 0.07, 0.07, 0.04, 8);
    b.sphere('brand', g.x, 1.9, g.z + 0.1, 0.07, 0.07, 0.04, 8);
  }
  // the airside: apron, taxiway, runway with markings and edge lights, a low fence all round, a windsock
  b.box(
    'stone',
    (APRON.x0 + APRON.x1) / 2,
    0.006,
    (APRON.z0 + APRON.z1) / 2,
    APRON.x1 - APRON.x0,
    0.012,
    APRON.z1 - APRON.z0,
  );
  b.box(
    'post',
    (TAXIWAY.x0 + TAXIWAY.x1) / 2,
    0.006,
    (TAXIWAY.z0 + TAXIWAY.z1) / 2,
    TAXIWAY.x1 - TAXIWAY.x0,
    0.012,
    TAXIWAY.z1 - TAXIWAY.z0,
  );
  b.box(
    'gold',
    (TAXIWAY.x0 + TAXIWAY.x1) / 2,
    0.014,
    (TAXIWAY.z0 + TAXIWAY.z1) / 2,
    0.12,
    0.004,
    TAXIWAY.z1 - TAXIWAY.z0,
  );
  const rz = (RUNWAY.z0 + RUNWAY.z1) / 2;
  const rl = RUNWAY.x1 - RUNWAY.x0;
  b.box('post', (RUNWAY.x0 + RUNWAY.x1) / 2, 0.008, rz, rl, 0.016, RUNWAY.z1 - RUNWAY.z0);
  for (let x = RUNWAY.x0 + 4; x < RUNWAY.x1 - 4; x += 2.4)
    b.box('frame', x + 0.6, 0.018, rz, 1.2, 0.004, 0.12);
  for (const end of [RUNWAY.x0 + 1.4, RUNWAY.x1 - 1.4])
    for (let i = -2; i <= 2; i++) b.box('frame', end, 0.018, rz + i * 0.8, 1.8, 0.004, 0.3);
  for (let x = RUNWAY.x0 + 1; x <= RUNWAY.x1 - 1; x += 3.5)
    for (const z of [RUNWAY.z0 - 0.3, RUNWAY.z1 + 0.3])
      b.sphere('lamp', x, 0.1, z, 0.1, 0.1, 0.1, 6);
  const fence = (ax: number, az: number, bx: number, bz: number) => {
    const len = Math.hypot(bx - ax, bz - az);
    const n = Math.ceil(len / 2.5);
    for (let i = 0; i <= n; i++)
      b.cyl('post', ax + ((bx - ax) * i) / n, 0, az + ((bz - az) * i) / n, 0.04, 0.95, 6);
    const mx = (ax + bx) / 2;
    const mz = (az + bz) / 2;
    const ry = Math.atan2(bx - ax, bz - az);
    for (const y of [0.45, 0.85]) b.box('frame', mx, y, mz, 0.04, 0.035, len, ry);
  };
  fence(AIRSIDE.x0, AIRSIDE.z0, AIRSIDE.x1, AIRSIDE.z0);
  fence(AIRSIDE.x1, AIRSIDE.z0, AIRSIDE.x1, AIRSIDE.z1);
  fence(AIRSIDE.x1, AIRSIDE.z1, AIRSIDE.x0, AIRSIDE.z1);
  fence(AIRSIDE.x0, AIRSIDE.z1, AIRSIDE.x0, AIRSIDE.z0);
  b.cyl('post', RUNWAY.x0 + 2, 0, RUNWAY.z0 - 2.2, 0.035, 2.2, 6);
  for (let i = 0; i < 4; i++)
    b.add(
      i % 2 ? 'frame' : 'awning',
      unitCone(8),
      new Matrix4().compose(
        new Vector3(RUNWAY.x0 + 2.5 + i * 0.3, 2.1, RUNWAY.z0 - 2.2),
        new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2),
        new Vector3(0.14 - i * 0.025, 0.3, 0.14 - i * 0.025),
      ),
    );
}

/* ---------- the central park ---------- */

function park(b: Builder): void {
  const P = PARK_PATHS;
  const IN = PARK_IN;
  // lawn, with soft mowing stripes
  b.box(tex('grass', 'grass'), 0, 0.074, 0, 2 * IN, 0.004, 2 * IN, 0, 0.4);
  for (let i = 0; i < 8; i++)
    b.box(tex('leaf2', 'grass'), -IN + 1 + i * 2, 0.0755, 0, 1, 0.002, 2 * IN - 0.2, 0, 0.4);
  // paths: promenades to the four entrances, the ring path, the path to the lot corner, the gazebo spur
  const path = tex('wall1', 'paving');
  b.box(path, 0, 0.078, 0, 2 * P.promenade, 0.004, 2 * IN, 0, 0.8);
  b.box(path, 0, 0.0782, 0, 2 * IN, 0.004, 2 * P.promenade, 0, 0.8);
  b.add(
    path,
    template('parkRing', () =>
      new RingGeometry(P.ring - P.ringHalf, P.ring + P.ringHalf, 96).rotateX(-Math.PI / 2),
    ),
    new Matrix4().makeTranslation(0, 0.0784, 0),
    0.8,
  );
  const diag = Math.hypot(IN, IN) - PLAZA.r + 0.4;
  const dc = (PLAZA.r + Math.hypot(IN, IN)) / 2 / Math.SQRT2;
  b.box(path, dc, 0.0786, -dc, 2 * P.diagonal, 0.004, diag, Math.PI / 4, 0.8);
  const gr = Math.hypot(GAZEBO.x, GAZEBO.z) - GAZEBO.r;
  const sc = (gr + P.ring) / 2 / Math.SQRT2;
  b.box(path, -sc, 0.0786, -sc, 1.0, 0.004, gr - P.ring + 0.9, -Math.PI / 4, 0.8);
  // plaza, fountain — above every park path (their tops reach 0.0806), or a promenade fights with the paving or shows
  // through it; still under the chibi's shadow and ring (ground 0.08 + 0.012)
  b.disc(tex('cobble2', 'cobble'), PLAZA.x, 0.082, PLAZA.z, PLAZA.r, 64, 0.6);
  b.add(
    'stone',
    template('plazaRim', () => new RingGeometry(PLAZA.r, PLAZA.r + 0.14, 64).rotateX(-Math.PI / 2)),
    new Matrix4().makeTranslation(PLAZA.x, 0.0828, PLAZA.z),
  );
  b.add(
    'kerb',
    template('plazaInner', () =>
      new RingGeometry(FOUNTAIN_R + 0.15, FOUNTAIN_R + 0.32, 48).rotateX(-Math.PI / 2),
    ),
    new Matrix4().makeTranslation(PLAZA.x, 0.0836, PLAZA.z),
  );
  fountain(b);
  // stone pillars with lamps at each entrance of the hedge (the hedge runs are part of the shared plan)
  for (const { x, z } of TOWN_DECOR.pillars) {
    b.box('stone', x, 0.45, z, 0.36, 0.8, 0.36);
    b.box('kerb', x, 0.88, z, 0.44, 0.08, 0.44);
    b.sphere('flat:lamp', x, 1.04, z, 0.12);
  }
  // pond (sunken water, stones on its rim, lily pads), the wooden bridge of the ring path
  b.disc('kerb', POND.x, 0.079, POND.z, POND.r + 0.12, 48);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const px = POND.x + Math.cos(a) * (POND.r + 0.05);
    const pz = POND.z + Math.sin(a) * (POND.r + 0.05);
    if (Math.abs(Math.hypot(px, pz) - P.ring) < P.ringHalf + 0.25) continue; // the bridge lands here
    b.sphere('stone', px, 0.11, pz, 0.17, 0.1, 0.14, 7);
  }
  for (let i = 0; i < 6; i++) {
    const a = 1.9 + i * 0.75;
    const r = 0.6 + (i % 3) * 0.35;
    b.cyl(
      'leaf2',
      POND.x + Math.cos(a) * r,
      POND_WATER + 0.004,
      POND.z + Math.sin(a) * r,
      0.18,
      0.012,
      10,
    );
    if (i % 2 === 0)
      b.sphere(
        'flower1',
        POND.x + Math.cos(a) * r,
        POND_WATER + 0.04,
        POND.z + Math.sin(a) * r,
        0.05,
        0.04,
        0.05,
        6,
      );
  }
  const half = BRIDGE_HALF_LENGTH;
  b.push(BRIDGE_MID.x, 0, BRIDGE_MID.z, -BRIDGE_ANGLE);
  b.box('trunk', 0, BRIDGE_TOP - 0.06, 0, 0.98, 0.06, 2 * half);
  for (let i = -6; i <= 6; i++) b.box('wood', 0, BRIDGE_TOP - 0.02, i * 0.3, 0.92, 0.04, 0.27);
  for (const s of [-1, 1]) {
    for (let i = -6; i <= 6; i += 2)
      b.box('wood', s * 0.47, BRIDGE_TOP + 0.2, i * 0.3, 0.06, 0.44, 0.06);
    b.box('wood', s * 0.47, BRIDGE_TOP + 0.42, 0, 0.07, 0.06, 2 * half - 0.04);
  }
  b.pop();
  // gazebo: octagonal floor and roof, white posts, railing, a bench inside
  {
    const { x, z, r } = GAZEBO;
    b.cyl('stone', x, 0.0, z, r + 0.08, 0.18, 8);
    b.cyl('wood', x, 0.18, z, r - 0.05, 0.04, 8);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = x + Math.cos(a) * (r - 0.12);
      const pz = z + Math.sin(a) * (r - 0.12);
      b.cyl('frame', px, 0.22, pz, 0.06, 1.45, 8);
      const open = Math.abs(((a - Math.PI / 4 + Math.PI * 2) % (Math.PI * 2)) - Math.PI / 8) < 0.3;
      if (!open) {
        const a2 = a + Math.PI / 4;
        const mx = (px + x + Math.cos(a2) * (r - 0.12)) / 2;
        const mz = (pz + z + Math.sin(a2) * (r - 0.12)) / 2;
        b.box(
          'frame',
          mx,
          0.55,
          mz,
          0.06,
          0.05,
          2 * (r - 0.12) * Math.sin(Math.PI / 8),
          a + Math.PI / 8 + Math.PI / 2,
        );
      }
    }
    b.cyl('frame', x, 1.65, z, r + 0.1, 0.12, 8);
    b.cone(tex('roof4', 'roof'), x, 1.77, z, r + 0.32, 1.0, 8, Math.PI / 8);
    b.sphere('gold', x, 2.86, z, 0.09);
    bench(b, x, z - 0.35, 0, 0.22);
  }
}

/* ---------- the Khu trò chơi lot ---------- */

function lot(b: Builder): void {
  const cx = (LOT.x0 + LOT.x1) / 2;
  const cz = (LOT.z0 + LOT.z1) / 2;
  // two-tone tiles over the lot, a ring of coloured tiles around the carousel
  b.box(tex('court', 'tiles'), cx, 0.0745, cz, LOT.x1 - LOT.x0, 0.004, LOT.z1 - LOT.z0, 0, 0.5);
  b.add(
    'flower4',
    template('carouselRing', () =>
      new RingGeometry(CAROUSEL.r + 0.15, CAROUSEL.r + 0.4, 40).rotateX(-Math.PI / 2),
    ),
    new Matrix4().makeTranslation(CAROUSEL.x, 0.078, CAROUSEL.z),
  );
  // a low picket fence in the four flower colours (the shared plan: front with the gate's opening, the passage ends,
  // the gaps of the back row)
  const colors: PaletteKey[] = ['flower1', 'flower2', 'flower3', 'flower4'];
  for (const f of TOWN_DECOR.fences) {
    const len = Math.hypot(f.bx - f.ax, f.bz - f.az);
    const n = Math.max(2, Math.round(len / 0.24));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      b.box(
        colors[i % 4] ?? 'flower1',
        f.ax + (f.bx - f.ax) * t,
        0.33,
        f.az + (f.bz - f.az) * t,
        0.08,
        0.5,
        0.08,
      );
    }
    const ry = Math.atan2(f.bx - f.ax, f.bz - f.az);
    b.box('frame', (f.ax + f.bx) / 2, 0.5, (f.az + f.bz) / 2, 0.05, 0.06, len, ry);
    b.box('frame', (f.ax + f.bx) / 2, 0.22, (f.az + f.bz) / 2, 0.05, 0.06, len, ry);
  }
  // the gate: striped pillars, an arch, the signboard (its text is a separate mesh made by the scene), bulbs
  const fz = LOT.z1 - 0.12;
  for (const { x } of TOWN_DECOR.gatePillars) {
    b.cyl('stone', x, 0.0, fz, 0.26, 0.2, 12);
    for (let i = 0; i < 6; i++)
      b.cyl(i % 2 ? 'crossing' : 'awning', x, 0.2 + i * 0.5, fz, 0.17, 0.5, 12);
    b.sphere('gold', x, 3.3, fz, 0.2);
  }
  b.add(
    'gold',
    template('gateArch', () => new TorusGeometry(LOT_GATE.half + 0.12, 0.09, 8, 32, Math.PI)),
    new Matrix4().makeTranslation(LOT_GATE.x, 3.15, fz),
  );
  // V26-72: the signboard itself is the scene's (it turns to face the viewer — `GATE_SIGN`)
  // bunting from the gate to the runner's front
  const bunting = (a: Vector3, c: Vector3) => {
    const n = 11;
    const flags: PaletteKey[] = ['awning', 'flower2', 'cyan', 'flower1', 'hedge'];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const sag = Math.sin(Math.PI * t) * 0.45;
      const p = a.clone().lerp(c, t);
      p.y -= sag;
      const dir = c.clone().sub(a).normalize();
      const side = new Vector3(dir.z, 0, -dir.x).multiplyScalar(0.12);
      b.tri(
        flags[i % flags.length] ?? 'awning',
        p.clone().add(side),
        p.clone().sub(side),
        new Vector3(p.x, p.y - 0.24, p.z),
      );
      b.tri(
        flags[i % flags.length] ?? 'awning',
        p.clone().sub(side),
        p.clone().add(side),
        new Vector3(p.x, p.y - 0.24, p.z),
      );
    }
  };
  const runner = ITEM_PLANS.runner;
  bunting(
    new Vector3(LOT_GATE.x - 1.9, 3.2, fz),
    new Vector3(runner.x - runner.w / 2 + 0.3, 2.3, runner.z + runner.d / 2),
  );
  bunting(
    new Vector3(LOT_GATE.x + 1.9, 3.2, fz),
    new Vector3(runner.x + runner.w / 2 - 0.3, 2.3, runner.z + runner.d / 2),
  );
  // balloons tied to a post (the shared plan's post)
  const post = TOWN_DECOR.posts[0] ?? { x: LOT_COURT.x0 + 0.55, z: LOT_COURT.z1 - 0.9 };
  const bx = post.x;
  const bz = post.z;
  b.cyl('post', bx, 0.075, bz, 0.04, 1.1, 6);
  const balloonColors: PaletteKey[] = ['awning', 'cyan', 'flower2', 'flower4', 'flower1'];
  balloonColors.forEach((c, i) => {
    const a = (i / balloonColors.length) * Math.PI * 2;
    const x = bx + Math.cos(a) * 0.28;
    const z = bz + Math.sin(a) * 0.28;
    const y = 1.95 + (i % 2) * 0.25;
    b.cyl('frame', (x + bx) / 2, 1.1, (z + bz) / 2, 0.006, y - 1.1, 3);
    b.sphere(c, x, y + 0.2, z, 0.2, 0.24, 0.2, 10);
  });
}

/* ---------- the houses (the shared plan: where, which style, which colours) ---------- */

const WALLS: PaletteKey[] = ['wall1', 'wall2', 'wall3', 'wall4', 'wall5', 'wall6', 'wall7'];
const ROOFS: PaletteKey[] = ['roof1', 'roof2', 'roof3', 'roof4', 'roof5', 'roof1'];

function houses(b: Builder, rng: () => number): Vector3 {
  let roof = new Vector3(-15, 3, -5);
  let roofBest = Infinity;
  for (const h of TOWN_DECOR.houses) {
    b.push(h.x, 0.075, h.z);
    const { top } = styledHouse(
      b,
      {
        style: h.style,
        w: h.w,
        d: h.d,
        wall: WALLS[h.wall] ?? 'wall1',
        roof: ROOFS[h.roof] ?? 'roof1',
        front: h.front,
      },
      rng,
    );
    b.pop();
    if (within(CORE, h.x, h.z)) {
      const dist = Math.hypot(h.x + 15, h.z + 5);
      if (dist < roofBest) {
        roofBest = dist;
        roof = new Vector3(h.x, top + 0.075, h.z);
      }
    }
  }
  return roof;
}

/* ---------- fountain, water, the bridge ---------- */

/** Water level of the pond, the top of the bridge deck (the chibi walks on it — `groundHeight`). */
const POND_WATER = 0.1;
const BRIDGE_TOP = 0.17;

/**
 * Height of the walkable ground at (x, z) (AC-12.4): the bridge deck over the pond, the paving and lawns of the town,
 * the meadow outside it.
 */
export function groundHeight(x: number, z: number): number {
  const dx = x - BRIDGE_MID.x;
  const dz = z - BRIDGE_MID.z;
  const across = dx * Math.cos(BRIDGE_ANGLE) + dz * Math.sin(BRIDGE_ANGLE);
  const along = -dx * Math.sin(BRIDGE_ANGLE) + dz * Math.cos(BRIDGE_ANGLE);
  if (Math.abs(across) <= 0.5 && Math.abs(along) <= BRIDGE_HALF_LENGTH) return BRIDGE_TOP + 0.01;
  // V26-107: the river's bridges in the north outskirts and the valley (their decks run along z)
  if (RIVER_BRIDGES.some((b) => Math.abs(x - b.x) <= b.half && Math.abs(z - b.z) <= b.len))
    return RIVER_DECK_Y + 0.01;
  return within(TOWN, x, z) ? 0.08 : 0.01;
}

/** The tiered fountain of the plaza (its water and jets are animated by the scene). */
function fountain(b: Builder): void {
  const { x, z } = PLAZA;
  b.cyl('stone', x, 0.08, z, FOUNTAIN_R, 0.34, 40);
  b.add(
    'stone',
    template('fRim', () => new TorusGeometry(FOUNTAIN_R - 0.04, 0.07, 8, 48).rotateX(Math.PI / 2)),
    new Matrix4().makeTranslation(x, 0.43, z),
  );
  b.cyl('stone', x, 0.3, z, 0.2, 0.95, 16, 0.75);
  b.cyl('stone', x, 1.05, z, 0.62, 0.16, 32, 1);
  b.cyl('stone', x, 0.95, z, 0.28, 0.12, 16, 2.2);
  b.cyl('stone', x, 1.2, z, 0.1, 0.5, 12);
  b.cyl('stone', x, 1.62, z, 0.32, 0.1, 24);
  b.sphere('stone', x, 1.82, z, 0.12, 0.14, 0.12);
}

/** Fountain and pond water surfaces (one animated material). */
export function waterMeshes(material: Material, P?: Palette): Mesh[] {
  const out: Mesh[] = [];
  const disc = (x: number, y: number, z: number, r: number) => {
    const m = new Mesh(new CircleGeometry(r, 40).rotateX(-Math.PI / 2), material);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    out.push(m);
  };
  disc(PLAZA.x, 0.425, PLAZA.z, FOUNTAIN_R - 0.08);
  disc(PLAZA.x, 1.215, PLAZA.z, 0.56);
  disc(PLAZA.x, 1.725, PLAZA.z, 0.28);
  disc(POND.x, POND_WATER, POND.z, POND.r);
  // V26-107: the river, its source lake in the mountains and the village's lake
  out.push(...riverWaterMeshes(material, P));
  return out;
}

/* ---------- the gate's signboard ---------- */

/**
 * V26-72 (owner 2026-12-01: the words were not sharp): the gate's signboard — a large marquee board standing on the
 * arch's top (centre `y`, `z` in front of the gate line), square with the gate (V26-75: never turned askew to it) and
 * leaning back by `tilt` towards the camera looking down, so the words read large; drawn by the scene with its text.
 */
export const GATE_SIGN = { y: 5.86, z: 0.1, w: 5.8, h: 1.55, tilt: 0.5 } as const;

/** The text "Khu trò chơi" for the gate's signboard (019 §7, V26-47), drawn on a canvas at the full device resolution. */
/** 022: the same signboard texture also writes "Phố giao tiếp" for the arch of the conversation street. */
export function signTexture(
  anisotropy: number,
  font: string,
  text = 'Khu trò chơi',
): Texture | null {
  if (typeof document === 'undefined') return null;
  // V26-72: the words as large as the board allows, a crisp dark outline instead of a blurred shadow (the blur made the
  // edges soft), mipmaps with anisotropic filtering. V26-99 P3-4: 1024 px wide (the 5.8 m board spans about 1000 device px
  // at the largest zoom) — a quarter of the 2048 × 512 texture's memory
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, c.width, c.height);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 170;
  g.font = `900 ${size}px ${font}`;
  while (g.measureText(text).width > c.width * 0.9 && size > 60) {
    size -= 5;
    g.font = `900 ${size}px ${font}`;
  }
  const y = c.height / 2 + size * 0.04;
  g.lineJoin = 'round';
  g.lineWidth = Math.round(size * 0.14);
  g.strokeStyle = '#0b1a45';
  g.strokeText(text, c.width / 2, y);
  g.fillStyle = '#ffffff';
  g.fillText(text, c.width / 2, y);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = anisotropy;
  t.generateMipmaps = true;
  return t;
}

/* ---------- the carousel (its own group: the scene turns it, still under reduced motion — AC-11.5) ---------- */

/** The carousel of the Khu trò chơi courtyard, centred on 0 (local frame). */
export function buildCarousel(b: Builder): void {
  const r = CAROUSEL.r;
  b.cyl('stone', 0, 0, 0, r + 0.06, 0.1, 28);
  b.cyl('wall5', 0, 0.1, 0, r - 0.04, 0.08, 28);
  b.cyl('gold', 0, 0.18, 0, 0.13, 1.42, 12);
  const colors: PaletteKey[] = ['awning', 'cyan', 'flower2', 'flower4', 'hedge', 'flower1'];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = Math.cos(a) * (r - 0.3);
    const pz = Math.sin(a) * (r - 0.3);
    b.cyl('gold', px, 0.18, pz, 0.022, 1.42, 6);
    // a little horse: body, neck and head, legs, facing along the turn
    const y = 0.55 + (i % 2) * 0.14;
    b.push(px, y, pz, -a);
    const c = colors[i] ?? 'awning';
    b.box(c, 0, 0, 0, 0.12, 0.16, 0.36);
    b.box(c, 0, 0.13, 0.16, 0.09, 0.2, 0.1);
    b.box(c, 0, 0.21, 0.24, 0.08, 0.08, 0.14);
    for (const [lx, lz] of [
      [-0.04, -0.12],
      [0.04, -0.12],
      [-0.04, 0.12],
      [0.04, 0.12],
    ] as const)
      b.box('frame', lx, -0.14, lz, 0.03, 0.14, 0.03);
    b.pop();
  }
  b.cyl('awning2', 0, 1.58, 0, r + 0.14, 0.1, 24);
  b.cone('awning', 0, 1.68, 0, r + 0.16, 0.62, 12);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    b.sphere(
      i % 2 ? 'awning' : 'awning2',
      Math.cos(a) * (r + 0.14),
      1.56,
      Math.sin(a) * (r + 0.14),
      0.09,
      0.07,
      0.09,
      8,
    );
  }
  b.sphere('gold', 0, 2.36, 0, 0.08);
}
