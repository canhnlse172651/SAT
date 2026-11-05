/**
 * The S26 town (019 §7 "Bản đồ thành phố", V26-45, V26-47): streets with kerbs and zebra crossings, the central park
 * (plaza and tiered fountain, promenades, ring path, pond with a wooden bridge, gazebo, flower gardens, three kinds of
 * trees, hedges, benches, lamps), the Khu trò chơi lot (courtyard, fence, arched gate with its signboard, bunting,
 * balloons; the carousel is animated by the scene), rows of houses in nine styles, meadow trees. Static primitives into
 * the batch builder; lazy chunk with `city-scene.ts`.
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
  CAROUSEL,
  FOUNTAIN_R,
  FURNITURE,
  GAZEBO,
  ITEM_PLANS,
  LOT,
  LOT_BLOCK,
  LOT_COURT,
  LOT_GATE,
  LOT_PASSAGE,
  PARK_BLOCK,
  PARK_IN,
  PARK_PATHS,
  PLAZA,
  POND,
  ROAD_HALF,
  STREET_HALF,
  STREET_SEGMENTS,
  TOWN,
  WALK,
  X_STREETS,
  Z_STREETS,
  onWalkSurface,
  seeded,
  type ItemPlan,
  type Rect,
} from '@sat/shared';
import {
  type Builder,
  HOUSE_STYLES,
  STYLE_WIDTH,
  type HouseStyle,
  type PaletteKey,
  bench,
  cherry,
  flowerBed,
  hedge,
  lamp,
  pine,
  planter,
  styledHouse,
  tex,
  template,
  tree,
  unitDisc,
} from './city-art';

export interface TownInfo {
  /** A roof top of a decorative house in the core (QA spot for AC-12.5). */
  roof: Vector3;
}

const within = (r: Rect, x: number, z: number) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;

/** The blocks between the streets: the park and the lot are one block each (V26-47). */
function blocks(): { r: Rect; kind: 'houses' | 'park' | 'lot' }[] {
  const out: { r: Rect; kind: 'houses' | 'park' | 'lot' }[] = [];
  const merged = (x: number, z: number) =>
    within({ ...PARK_BLOCK }, x, z) ? 'park' : within({ ...LOT_BLOCK }, x, z) ? 'lot' : null;
  for (let i = 0; i < X_STREETS.length - 1; i++)
    for (let j = 0; j < Z_STREETS.length - 1; j++) {
      const x0 = X_STREETS[i] ?? 0;
      const x1 = X_STREETS[i + 1] ?? 0;
      const z0 = Z_STREETS[j] ?? 0;
      const z1 = Z_STREETS[j + 1] ?? 0;
      if (merged((x0 + x1) / 2, (z0 + z1) / 2)) continue;
      out.push({ r: { x0, x1, z0, z1 }, kind: 'houses' });
    }
  out.push({ r: PARK_BLOCK, kind: 'park' }, { r: LOT_BLOCK, kind: 'lot' });
  return out;
}

/** Draws the static town into `b`. */
export function buildTown(b: Builder): TownInfo {
  const rng = seeded(4511);
  // meadow, the cobbled carriageways (one plane under the whole town)
  b.box('ground', 0, -0.06, 0, 400, 0.1, 400, 0, 0);
  b.add(
    tex('grass2', 'grass'),
    unitDisc(64),
    new Matrix4().compose(new Vector3(0, -0.005, 0), new Quaternion(), new Vector3(150, 1, 150)),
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
  const all = blocks();
  for (const { r, kind } of all) {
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
  crossings(b);
  park(b, rng);
  lot(b, rng);
  // street furniture of the core
  for (const f of FURNITURE) {
    if (f.kind === 'lamp') lamp(b, f.x, f.z);
    else if (f.kind === 'bench') bench(b, f.x, f.z, f.ry, 0.08);
    else planter(b, f.x, f.z, rng);
  }
  const roof = houses(b, all, rng);
  // meadow trees around the town
  const trand = seeded(77);
  for (let i = 0; i < 150; i++) {
    const a = trand() * Math.PI * 2;
    const r = 44 + trand() * 30;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (trand() < 0.35) pine(b, x, z, 1 + trand() * 0.7, 0);
    else tree(b, x, z, 1 + trand() * 0.8, trand, 0);
  }
  return { roof };
}

/** Zebra crossings on every approach of the core's street crossings. */
function crossings(b: Builder): void {
  const has = (axis: 'x' | 'z', at: number, along: number) =>
    STREET_SEGMENTS.some((s) => s.axis === axis && s.at === at && along > s.from && along < s.to);
  for (const jx of X_STREETS)
    for (const jz of Z_STREETS) {
      if (!within(WALK, jx, jz)) continue;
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

/* ---------- the central park ---------- */

function park(b: Builder, rng: () => number): void {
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
  // plaza, fountain
  b.disc(tex('cobble2', 'cobble'), PLAZA.x, 0.08, PLAZA.z, PLAZA.r, 64, 0.6);
  b.add(
    'stone',
    template('plazaRim', () => new RingGeometry(PLAZA.r, PLAZA.r + 0.14, 64).rotateX(-Math.PI / 2)),
    new Matrix4().makeTranslation(PLAZA.x, 0.082, PLAZA.z),
  );
  b.add(
    'kerb',
    template('plazaInner', () =>
      new RingGeometry(FOUNTAIN_R + 0.15, FOUNTAIN_R + 0.32, 48).rotateX(-Math.PI / 2),
    ),
    new Matrix4().makeTranslation(PLAZA.x, 0.083, PLAZA.z),
  );
  fountain(b);
  // hedge border with the five openings, stone pillars with lamps at each entrance
  const e = IN - 0.25;
  const gap = 1.35;
  const hedgeRun = (axis: 'x' | 'z', at: number, from: number, to: number) => {
    if (to - from < 0.3) return;
    const mid = (from + to) / 2;
    if (axis === 'x') hedge(b, mid, at, to - from, 0.34);
    else hedge(b, at, mid, 0.34, to - from);
  };
  hedgeRun('x', -e, -IN + 0.1, -gap); // north, west part
  hedgeRun('x', -e, gap, IN - 1.9); // north, east part up to the corner opening
  hedgeRun('x', e, -IN + 0.1, -gap);
  hedgeRun('x', e, gap, IN - 0.1);
  hedgeRun('z', -e, -IN + 0.1, -gap);
  hedgeRun('z', -e, gap, IN - 0.1);
  hedgeRun('z', e, -IN + 1.9, -gap); // east, south of the corner opening
  hedgeRun('z', e, gap, IN - 0.1);
  for (const [x, z] of [
    [-gap, -e],
    [gap, -e],
    [-gap, e],
    [gap, e],
    [-e, -gap],
    [-e, gap],
    [e, -gap],
    [e, gap],
    [IN - 1.9, -e],
    [e, -IN + 1.9],
  ] as const) {
    b.box('stone', x, 0.45, z, 0.36, 0.8, 0.36);
    b.box('kerb', x, 0.88, z, 0.44, 0.08, 0.44);
    b.sphere('flat:lamp', x, 1.04, z, 0.12);
  }
  // pond (sunken water, stones on its rim, lily pads), the wooden bridge of the ring path
  const bridgeA = Math.PI / 4; // the ring crosses the pond around this angle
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
  b.push(Math.cos(bridgeA) * P.ring, 0, Math.sin(bridgeA) * P.ring, -bridgeA);
  b.box('trunk', 0, BRIDGE_TOP - 0.06, 0, 0.98, 0.06, 4.0);
  for (let i = -6; i <= 6; i++) b.box('wood', 0, BRIDGE_TOP - 0.02, i * 0.3, 0.92, 0.04, 0.27);
  for (const s of [-1, 1]) {
    for (let i = -6; i <= 6; i += 2)
      b.box('wood', s * 0.47, BRIDGE_TOP + 0.2, i * 0.3, 0.06, 0.44, 0.06);
    b.box('wood', s * 0.47, BRIDGE_TOP + 0.42, 0, 0.07, 0.06, 3.96);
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
  // flower gardens: around the ring in the south-west quadrant, at the plaza's corners, by the entrances
  const beds: [number, number, number][] = [
    [-4.4, 4.4, 0.85],
    [-6.9, 2.5, 0.5],
    [-2.6, 6.9, 0.5],
    [-5.4, 6.6, 0.45],
    [-6.7, 5.3, 0.45],
    [2.6, -6.6, 0.55],
    [-2.9, -2.9, 0.45],
    [-6.6, -2.4, 0.5],
  ];
  for (const [x, z, r] of beds) flowerBed(b, x, z, r, rng);
  // trees: conifers and round trees inside the hedge, cherry blossoms by the pond and the gazebo, round ones on the lawns
  const spots: [number, number, 'pine' | 'tree' | 'cherry', number][] = [];
  for (let t = -IN + 1.1; t <= IN - 1.1; t += 1.75) {
    for (const [x, z] of [
      [t, -IN + 1.0],
      [t, IN - 1.0],
      [-IN + 1.0, t],
      [IN - 1.0, t],
    ] as const) {
      const k = spots.length % 3;
      spots.push([x, z, k === 1 ? 'pine' : 'tree', 0.9 + rng() * 0.3]);
    }
  }
  spots.push(
    [7.0, 2.6, 'cherry', 1.05],
    [2.7, 7.1, 'cherry', 1.0],
    [6.9, 6.9, 'cherry', 1.1],
    [-7.1, -3.5, 'cherry', 1.0],
    [-3.4, -7.1, 'cherry', 1.05],
    [-3.0, 3.0, 'cherry', 0.9],
    [4.8, -2.4, 'tree', 1.1],
    [2.4, -4.8, 'pine', 1.0],
    [6.4, -4.3, 'tree', 1.0],
  );
  const free = (x: number, z: number) =>
    !onWalkSurface(x, z) &&
    Math.hypot(x - POND.x, z - POND.z) > POND.r + 0.5 &&
    Math.hypot(x - GAZEBO.x, z - GAZEBO.z) > GAZEBO.r + 0.5 &&
    beds.every(([bx, bz, br]) => Math.hypot(x - bx, z - bz) > br + 0.45) &&
    Math.abs(x) < IN - 0.6 &&
    Math.abs(z) < IN - 0.6 &&
    // keep the five openings and the paths' margins clear
    Math.min(Math.abs(x), Math.abs(z)) > PARK_PATHS.promenade + 0.55;
  for (const [x, z, kind, s] of spots) {
    if (!free(x, z)) continue;
    if (kind === 'pine') pine(b, x, z, s, 0.075);
    else if (kind === 'cherry') cherry(b, x, z, s, rng, 0.075);
    else tree(b, x, z, s, rng, 0.075);
  }
  // benches facing the promenades and lamps along the ring, on the lawn
  for (const [x, z, ry] of [
    [-1.6, -5.4, Math.PI / 2],
    [1.6, 5.6, -Math.PI / 2],
    [5.4, 1.6, Math.PI],
    [-5.6, -1.6, 0],
    [-1.6, 6.8, Math.PI / 2],
    [6.8, -1.6, 0],
  ] as const)
    bench(b, x, z, ry, 0.075);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const r = P.ring + P.ringHalf + 0.25;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 0.3) continue;
    lamp(b, x, z, 0.075);
  }
}

/* ---------- the Khu trò chơi lot ---------- */

function lot(b: Builder, rng: () => number): void {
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
  // a low picket fence: front (between the front buildings and the gate), the ends of the passage, the back gaps
  const fence = (x0: number, z0: number, x1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(2, Math.round(len / 0.24));
    const colors: PaletteKey[] = ['flower1', 'flower2', 'flower3', 'flower4'];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      b.box(
        colors[i % 4] ?? 'flower1',
        x0 + (x1 - x0) * t,
        0.33,
        z0 + (z1 - z0) * t,
        0.08,
        0.5,
        0.08,
      );
    }
    const ry = Math.atan2(x1 - x0, z1 - z0);
    b.box('frame', (x0 + x1) / 2, 0.5, (z0 + z1) / 2, 0.05, 0.06, len, ry);
    b.box('frame', (x0 + x1) / 2, 0.22, (z0 + z1) / 2, 0.05, 0.06, len, ry);
  };
  const fz = LOT.z1 - 0.12;
  const gx0 = LOT_GATE.x - LOT_GATE.half - 0.3;
  const gx1 = LOT_GATE.x + LOT_GATE.half + 0.3;
  fence(ITEM_PLANS.quiz.x + ITEM_PLANS.quiz.w / 2 + 0.1, fz, gx0, fz);
  fence(gx1, fz, ITEM_PLANS.soon3.x - ITEM_PLANS.soon3.w / 2 - 0.1, fz);
  fence(LOT.x0 + 0.08, LOT_PASSAGE.z0 - 0.05, LOT.x0 + 0.08, LOT_PASSAGE.z1 + 0.25);
  fence(LOT.x1 - 0.08, LOT_PASSAGE.z0 - 0.05, LOT.x1 - 0.08, LOT_PASSAGE.z1 + 0.25);
  const backs: ItemPlan[] = [ITEM_PLANS.soon1, ITEM_PLANS.runner, ITEM_PLANS.soon2];
  for (let i = 0; i < backs.length - 1; i++) {
    const a = backs[i];
    const c = backs[i + 1];
    if (a && c) fence(a.x + a.w / 2 + 0.1, LOT.z0 + 0.1, c.x - c.w / 2 - 0.1, LOT.z0 + 0.1);
  }
  // the gate: striped pillars, an arch, the signboard (its text is a separate mesh made by the scene), bulbs
  for (const s of [-1, 1]) {
    const x = LOT_GATE.x + s * (LOT_GATE.half + 0.12);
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
  b.box('primary', LOT_GATE.x, 2.75, fz, 3.7, 0.9, 0.16);
  b.box('gold', LOT_GATE.x, 2.75, fz - 0.02, 3.86, 1.04, 0.12);
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    b.sphere('flat:lamp', LOT_GATE.x - 1.85 + t * 3.7, 3.25, fz + 0.09, 0.045);
    b.sphere('flat:lamp', LOT_GATE.x - 1.85 + t * 3.7, 2.25, fz + 0.09, 0.045);
  }
  // bunting from the gate to the runner's front
  const bunting = (a: Vector3, c: Vector3) => {
    const n = 11;
    const colors: PaletteKey[] = ['awning', 'flower2', 'cyan', 'flower1', 'hedge'];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const sag = Math.sin(Math.PI * t) * 0.45;
      const p = a.clone().lerp(c, t);
      p.y -= sag;
      const dir = c.clone().sub(a).normalize();
      const side = new Vector3(dir.z, 0, -dir.x).multiplyScalar(0.12);
      b.tri(
        colors[i % colors.length] ?? 'awning',
        p.clone().add(side),
        p.clone().sub(side),
        new Vector3(p.x, p.y - 0.24, p.z),
      );
      b.tri(
        colors[i % colors.length] ?? 'awning',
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
  // balloons tied to a post, flower planters by the fence
  const bx = LOT_COURT.x0 + 0.55;
  const bz = LOT_COURT.z1 - 0.9;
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
  for (const x of [LOT_COURT.x0 + 0.3, LOT_COURT.x1 - 0.3])
    planter(b, x, LOT_COURT.z0 + 0.4, rng, 0.075);
}

/* ---------- the houses ---------- */

const WALLS: PaletteKey[] = ['wall1', 'wall2', 'wall3', 'wall4', 'wall5', 'wall6', 'wall7'];
const ROOFS: PaletteKey[] = ['roof1', 'roof2', 'roof3', 'roof4', 'roof5', 'roof1'];

function houses(b: Builder, all: { r: Rect; kind: string }[], rng: () => number): Vector3 {
  let roof = new Vector3(-15, 3, -5);
  let roofBest = Infinity;
  const plans = Object.values(ITEM_PLANS);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)] as T;
  let last: HouseStyle | null = null;
  let order = 0;
  for (const { r, kind } of all) {
    if (kind !== 'houses') continue;
    const x0 = r.x0 + STREET_HALF;
    const x1 = r.x1 - STREET_HALF;
    const z0 = r.z0 + STREET_HALF;
    const z1 = r.z1 - STREET_HALF;
    const bx = (x0 + x1) / 2;
    const bz = (z0 + z1) / 2;
    const core = within(WALK, bx, bz);
    // a few outer blocks are gardens
    if (!core && rng() < 0.12) {
      hedge(b, bx, z0 + 0.2, x1 - x0 - 0.4, 0.3);
      hedge(b, x0 + 0.2, bz, 0.3, z1 - z0 - 0.4);
      hedge(b, x1 - 0.2, bz + 0.5, 0.3, z1 - z0 - 1.4);
      flowerBed(b, bx, bz, 0.8, rng);
      for (let i = 0; i < 4; i++) {
        const tx = bx + (i % 2 ? 1.9 : -1.9);
        const tz = bz + (i < 2 ? -1.9 : 1.9);
        if (i === 1) pine(b, tx, tz, 1.1, 0.075);
        else tree(b, tx, tz, 1 + rng() * 0.3, rng);
      }
      bench(b, bx, bz + 1.5, 0, 0.075);
      continue;
    }
    // two rows: front (street to the south, facing +z) and back (street to the north)
    for (const row of ['front', 'back'] as const) {
      const depth = row === 'front' ? 2.5 + rng() * 0.3 : 2.3 + rng() * 0.3;
      const zc = row === 'front' ? z1 - depth / 2 : z0 + depth / 2;
      let x = x0;
      while (x < x1 - 1.7) {
        // the next style: round-robin through a shuffled order, never the same as the neighbour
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
          (p: ItemPlan) =>
            Math.abs(p.x - xc) < (p.w + w) / 2 + 0.1 &&
            Math.abs(p.z - zc) < (p.d + depth) / 2 + 0.1,
        );
        if (hit) {
          // a building of §7 stands here: carry on right after it
          x = hit.x + hit.w / 2 + 0.15;
          continue;
        }
        x += w + 0.12;
        last = style;
        b.push(xc, 0.075, zc);
        const { top } = styledHouse(
          b,
          { style, w, d: depth, wall: pick(WALLS), roof: pick(ROOFS), front: row === 'front' },
          rng,
        );
        b.pop();
        if (core) {
          const dist = Math.hypot(xc + 15, zc + 5);
          if (dist < roofBest) {
            roofBest = dist;
            roof = new Vector3(xc, top + 0.075, zc);
          }
        }
      }
      if (row === 'back' && rng() < 0.7) tree(b, bx + (rng() - 0.5) * 3, bz + 0.3, 0.6, rng);
      last = null;
    }
  }
  return roof;
}

/* ---------- fountain, water, the bridge ---------- */

/** Water level of the pond, the top of the bridge deck (the chibi walks on it — `groundHeight`). */
const POND_WATER = 0.1;
const BRIDGE_TOP = 0.17;

/** Height of the walkable ground at (x, z): the bridge deck over the pond, the paving elsewhere (AC-12.4). */
export function groundHeight(x: number, z: number): number {
  const onRing = Math.abs(Math.hypot(x, z) - PARK_PATHS.ring) <= PARK_PATHS.ringHalf + 0.15;
  return onRing && Math.hypot(x - POND.x, z - POND.z) <= POND.r + 0.3 ? BRIDGE_TOP + 0.01 : 0.08;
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
export function waterMeshes(material: Material): Mesh[] {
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
  return out;
}

/* ---------- the gate's signboard ---------- */

/** The text "Khu trò chơi" for the gate's signboard (019 §7, V26-47), drawn on a canvas at the full device resolution. */
export function signTexture(anisotropy: number, font: string): Texture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 132px ${font}`;
  g.shadowColor = 'rgba(0,0,0,0.35)';
  g.shadowOffsetY = 6;
  g.shadowBlur = 8;
  g.fillText('Khu trò chơi', c.width / 2, c.height / 2 + 6);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = anisotropy;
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
