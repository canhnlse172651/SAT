/**
 * 024 S32 — the temple drawn procedurally (spec §7 "Sân chùa", "Chánh điện"; NFR-1: no model files). Two areas of one
 * plan (`@sat/shared` temple.ts): the courtyard (V26-67: the map's paifang gate seen from inside, flagstones, the bronze
 * censer with incense, bamboo groves on both sides, stone lanterns and the map's main hall facade — `temple-model.ts` — with
 * the plaque 大雄宝殿) and, apart, the
 * main hall (the golden Buddha seated on a lotus with a halo, the altar with candles, a censer, flowers and fruit, the
 * merit box 功德箱, red columns, lanterns and banners, warm light, a wooden floor and 24 cushions). Loaded only by the
 * lazy 3D chunk. Local frame: x right, z towards the camera, ground at y = 0.
 */
import {
  COURT_HALL,
  COURT_LANTERNS,
  COURT_BAMBOO,
  CUSHIONS,
  CUSHION_R,
  HALL_ALTAR,
  HALL_COLUMNS,
  HALL_MERIT_BOX,
  HALL_X,
  TEMPLE_COURT,
  TEMPLE_HALL,
  TEMPLE_POINTS,
  type RoomPoint,
  seeded,
} from '@sat/shared';
import {
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  Group,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import { Builder, tex } from '../village/city-art';
import { buildBuddha } from './temple-buddha';
import {
  TEMPLE_KEYS,
  bambooGrove,
  censer as censerBig,
  compoundWall,
  hallLayout,
  mainHall,
  paifang,
  paifangLayout,
  stoneLantern,
} from './temple-model';

/** Height of the hall's back wall (the camera keeps it in view). */
export const HALL_WALL_H = 6.4;
/** Height of the hall's ridge seen over the court's back edge (the camera keeps it in view; V26-67 hall, ridge behind z0). */
export const COURT_BACK_H = 6.9;

/** A coniferous tree (tùng / bách): trunk and stacked cones. */
function pine(b: Builder, x: number, z: number, s = 1) {
  b.cyl('trunk', x, 0, z, 0.12 * s, 0.9 * s, 8);
  for (let i = 0; i < 3; i++)
    b.cone('pine', x, (0.7 + i * 0.6) * s, z, (0.85 - i * 0.22) * s, 1.0 * s, 10);
}

/** The bronze censer (香炉) of the court: three legs, a round belly, a lid, incense sticks. */
function censer(b: Builder, x: number, z: number, s: number) {
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    b.cyl('trim', x + Math.cos(a) * 0.38 * s, 0, z + Math.sin(a) * 0.38 * s, 0.07 * s, 0.35 * s, 6);
  }
  b.sphere('trim', x, 0.62 * s, z, 0.55 * s, 0.38 * s, 0.55 * s, 16);
  b.cyl('gold', x, 0.88 * s, z, 0.5 * s, 0.06 * s, 16);
  b.cyl('trim', x, 0.94 * s, z, 0.32 * s, 0.18 * s, 12);
  b.cone('trim', x, 1.1 * s, z, 0.3 * s, 0.4 * s, 8);
  for (const sx of [-1, 1])
    b.box('gold', x + sx * 0.55 * s, 0.86 * s, z, 0.08 * s, 0.26 * s, 0.22 * s);
  // incense sticks with glowing tips
  for (let i = 0; i < 5; i++) {
    const ix = x + (i - 2) * 0.09 * s;
    b.box('flower3', ix, 1.0 * s + 0.25, z + 0.2 * s, 0.02, 0.5, 0.02);
    b.box('flat:lamp', ix, 1.0 * s + 0.52, z + 0.2 * s, 0.035, 0.04, 0.035);
  }
}

/** Shared shapes added through `Builder.add` (copied into the batches; built once). */
let shapes: {
  cyl: CylinderGeometry;
  ball: SphereGeometry;
  halo: TorusGeometry;
  aura: TorusGeometry;
} | null = null;
function shape(): NonNullable<typeof shapes> {
  shapes ??= {
    cyl: new CylinderGeometry(1, 1, 1, 20),
    ball: new SphereGeometry(1, 10, 8),
    halo: new TorusGeometry(1.0, 0.08, 8, 40),
    aura: new TorusGeometry(1.75, 0.07, 8, 48),
  };
  return shapes;
}

/**
 * S32's gate: the paifang of the map (`temple-model.ts`) at this scale, a little in front of the court (joined to its front
 * wall by two short walls) so that, seen from the camera (54° down), its middle roof and ridge stay below the HV starting
 * just inside it (AC-4.1: 2 m in front left the roof's back eave over the chibi's body).
 */
export const COURT_GATE = { z: TEMPLE_COURT.z1 + 3.0, g: 0.8 } as const;
/** S32's main hall: the hall of the map at this size, its podium filling `COURT_HALL`, its stairs ending at its front. */
export const COURT_HALL_SIZE = (() => {
  const w = COURT_HALL.x1 - COURT_HALL.x0 - (2.6 * (COURT_HALL.x1 - COURT_HALL.x0)) / 28.6;
  const d = 5.0;
  const { front } = hallLayout(w, d);
  return { w, d, z: COURT_HALL.z1 - front - d / 2 };
})();

/**
 * The round red door of the hall seen from the court (`mainHall` at `COURT_HALL_SIZE`): its wall plane (z), centre height
 * and radius — a tap on it enters the hall (AC-4.3).
 */
export const COURT_HALL_DOOR = (() => {
  const { w, d, z } = COURT_HALL_SIZE;
  const u = w / 26;
  const r = 1.75 * u;
  return { z: z + d / 2 - 1.7 * u, y: 1.4 * u + 0.15 * u + r, r };
})();

/** The courtyard of S32 (§7 "Sân chùa", V26-67). */
/** The steps of `buildCourt` (V26-99 P2-2: the scene gives the main thread back between them). */
export function* courtSteps(b: Builder): Generator<void, void> {
  const C = TEMPLE_COURT;
  const H = COURT_HALL_SIZE;
  // the hillside around and the flagstones of the court
  b.box(tex('grass', 'grass'), 0, -0.06, -2, C.x1 - C.x0 + 14, 0.1, C.z1 - C.z0 + 18, 0, 0.3);
  b.box(tex('paving', 'paving'), 0, 0, 0, C.x1 - C.x0, 0.02, C.z1 - C.z0, 0, 0.45);
  // (2) the stone path from the gate to the hall's stairs
  b.box(
    TEMPLE_KEYS.stone,
    0,
    0.015,
    (COURT_HALL.z1 + C.z1) / 2,
    2.2,
    0.02,
    C.z1 - COURT_HALL.z1,
    0,
    0.6,
  );
  // red walls with grey tiled caps: both sides, the back beside the hall, low on both sides of the gate
  const t = 0.3;
  for (const s of [-1, 1]) {
    compoundWall(b, s * (C.x1 - t / 2), C.z0 - 4, s * (C.x1 - t / 2), C.z1, 2.2, t);
    compoundWall(b, s * 5.1, C.z1 - t / 2, s * (C.x1 - t / 2), C.z1 - t / 2, 0.9, t);
    compoundWall(b, s * 5.1, C.z1 - t / 2, s * 5.1, COURT_GATE.z - 1.0, 0.9, t);
    compoundWall(b, s * (COURT_HALL.x1 + 0.3), C.z0 - 4, s * (C.x1 - t / 2), C.z0 - 4, 2.2, t);
  }
  yield;
  // (1) the paifang seen from inside (its plaque is a sign, its lanterns move — `templeSigns`, `templeMotion`)
  b.push(0, 0, COURT_GATE.z);
  paifang(b, COURT_GATE.g);
  b.pop();
  // (3) the censer in the middle of the court (its smoke rises — `templeMotion`)
  censerBig(b, TEMPLE_POINTS.censer.x, TEMPLE_POINTS.censer.z, 1.0);
  // (4) the bamboo groves sway (`templeMotion`); (5) the stone lanterns
  for (const l of COURT_LANTERNS) stoneLantern(b, l.x, l.z, 1.0);
  yield;
  // (6) the main hall at the end of the court: the map's facade (podium, double stair, railing, round windows and door,
  // double hip-and-gable roof)
  b.push(0, 0, H.z);
  mainHall(b, H.w, H.d);
  b.pop();
  // outside the walls: pines and bamboo peeking over (the hillside)
  for (const [x, z] of [
    [-11.5, -4],
    [11.5, -3],
    [-12, 3.5],
    [12, 4.5],
    [-8.5, -12.5],
    [8.8, -12.8],
  ] as const)
    pine(b, x, z, 1.4);
}

/**
 * V26-85: the temple grounds seen on both sides of the main hall (beyond its side walls), like the court outside — a
 * flagstone walk along the hall with stone lanterns, a garden of grass with bamboo groves (they sway, `templeMotion`),
 * the red compound wall with its tiled cap, and pines on the hillside beyond. Decorative only: nothing there is walkable.
 */
export const HALL_SIDE_BAMBOO: readonly (RoomPoint & { r: number })[] = [-1, 1].flatMap((s) => [
  { x: HALL_X + s * 12.6, z: -4.6, r: 1.05 },
  { x: HALL_X + s * 12.4, z: 2.4, r: 1.0 },
  { x: HALL_X + s * 16.8, z: -1.2, r: 1.1 },
]);
const HALL_YARD = 5.2;

function hallGrounds(b: Builder): void {
  const H = TEMPLE_HALL;
  const w = H.x1 - H.x0;
  // the hillside and a flagstone apron round the hall
  b.box(tex('grass', 'grass'), HALL_X, -0.09, -3, w + 44, 0.1, H.z1 - H.z0 + 30, 0, 0.3);
  b.box(tex('paving', 'paving'), HALL_X, -0.045, 0, w + 4.4, 0.05, H.z1 - H.z0 + 4.4, 0, 0.45);
  for (const s of [-1, 1]) {
    const xw = HALL_X + s * (w / 2);
    // the stone kerb of the walk
    b.box('stone', xw + s * 2.25, -0.01, 0, 0.14, 0.12, H.z1 - H.z0 + 4.5);
    // stone lanterns along the walk
    for (const z of [-4.5, 0, 4.5]) stoneLantern(b, xw + s * 1.25, z, 1.0);
    // the red compound wall of the grounds, with a gate-less corner behind the hall
    const xc = xw + s * HALL_YARD;
    compoundWall(b, xc, H.z0 - 3.2, xc, H.z1 + 3.0, 2.2, 0.3);
    compoundWall(b, xw, H.z0 - 3.2, xc, H.z0 - 3.2, 2.2, 0.3);
    // a censer-less garden: soil beds under the groves (drawn by `templeMotion`), low shrubs
    for (const [dx, z] of [
      [3.8, 5.6],
      [3.6, -1.2],
      [1.6, -7.6],
    ] as const)
      b.sphere('hedge', xw + s * dx, 0.2, z, 0.55, 0.38, 0.5, 10);
    // beyond the wall: pines on the hillside
    for (const [dx, z, k] of [
      [7.6, -8.5, 1.5],
      [8.4, 5.2, 1.3],
      [10.4, -4.8, 1.6],
      [11.2, 1.6, 1.4],
      [13.6, 6.4, 1.5],
      [14.6, -9.0, 1.7],
      [15.6, 2.6, 1.4],
      [18.4, -5.6, 1.6],
      [19.2, 5.0, 1.5],
    ] as const)
      pine(b, xw + s * dx, z, k);
  }
  // pines behind the hall, over its back wall
  for (const [x, z] of [
    [-6, -12.5],
    [-1.5, -13.2],
    [3.2, -12.6],
    [7.4, -13.4],
  ] as const)
    pine(b, HALL_X + x, z, 1.7);
}

/** The main hall of S32 (§7 "Chánh điện"). */
/** The steps of `buildHall` (V26-99 P2-2: the scene gives the main thread back between them). */
export function* hallSteps(b: Builder): Generator<void, void> {
  const H = TEMPLE_HALL;
  const w = H.x1 - H.x0;
  const d = H.z1 - H.z0;
  // V26-85: the temple grounds on both sides of the hall
  hallGrounds(b);
  yield;
  // (6) wooden floor, warm walls; the front wall stays low for the camera
  b.box(tex('wood', 'tiles'), HALL_X, 0, 0, w, 0.02, d, 0, 0.5);
  b.box('wall3', HALL_X, HALL_WALL_H / 2, H.z0 + 0.15, w, HALL_WALL_H, 0.3);
  for (const s of [-1, 1]) {
    b.box('wall3', HALL_X + s * (w / 2 - 0.15), HALL_WALL_H / 2, 0, 0.3, HALL_WALL_H, d);
    b.box('brand', HALL_X + s * (w / 2 - 0.15), 0.4, 0, 0.32, 0.8, d);
    b.box('brand', HALL_X + s * 5.5, 0.3, H.z1 - 0.15, 7.0, 0.6, 0.3);
  }
  b.box('brand', HALL_X, 0.4, H.z0 + 0.32, w, 0.8, 0.04);
  // a band of carved beams under the ceiling line
  b.box('brand', HALL_X, HALL_WALL_H - 0.3, H.z0 + 0.35, w, 0.4, 0.1);
  b.box('gold', HALL_X, HALL_WALL_H - 0.55, H.z0 + 0.38, w, 0.08, 0.08);
  // (4) red columns
  for (const c of HALL_COLUMNS) {
    b.cyl('stone', c.x, 0, c.z, 0.42, 0.18, 12);
    b.cyl('brand', c.x, 0.18, c.z, 0.3, HALL_WALL_H - 0.18, 14);
    b.cyl('gold', c.x, HALL_WALL_H - 0.6, c.z, 0.33, 0.1, 14);
  }
  // the altar platform
  const A = HALL_ALTAR;
  const ax = (A.x0 + A.x1) / 2;
  b.box(tex('stone', 'paving'), ax, 0.3, (A.z0 + A.z1) / 2, A.x1 - A.x0, 0.6, A.z1 - A.z0, 0, 0.5);
  b.box('brand', ax, 0.55, A.z1 - 0.02, A.x1 - A.x0, 0.1, 0.05);
  yield;
  // (1) the Buddha seated in meditation on a lotus (`temple-buddha.ts`), a halo behind the head and an aura behind the body;
  // with its lotus it is over three standing chibis tall (§7 "Chánh điện" #1)
  const bx = TEMPLE_POINTS.buddha.x;
  const bz = TEMPLE_POINTS.buddha.z;
  // drawn 1.1 × in its own frame, set back a little so the toes stay clear of the altar table
  const k = 1.1;
  const sz = bz - 0.12;
  b.push(bx, 0.6, sz, 0, k);
  const statue = buildBuddha(b, 0, 0, 0);
  b.pop();
  const headY = 0.6 + statue.head.y * k;
  b.add(
    'gold',
    shape().halo,
    new Matrix4().compose(
      new Vector3(bx, headY + 0.12, -6.55),
      new Quaternion(),
      new Vector3(1.08, 1.08, 1),
    ),
  );
  b.add(
    'lamp',
    shape().aura,
    new Matrix4().compose(
      new Vector3(bx, headY - 1.05, -6.6),
      new Quaternion(),
      new Vector3(1.12, 1.24, 1),
    ),
  );
  yield;
  // (2) the altar: red table, gold edge, two candles, a small censer, flowers and fruit
  const tz = TEMPLE_POINTS.altar.z;
  b.box('brand', bx, 0.95, tz, 5.4, 0.7, 0.75);
  b.box('gold', bx, 1.32, tz, 5.5, 0.05, 0.8);
  for (const s of [-1, 1]) {
    b.cyl('gold', bx + s * 2.2, 1.34, tz, 0.12, 0.08, 10);
    b.cyl('wall5', bx + s * 2.2, 1.42, tz, 0.07, 0.42, 10);
  }
  censer(b, bx, tz, 0.42);
  for (const s of [-1, 1]) {
    // flower vases
    b.cyl('roof4', bx + s * 1.45, 1.34, tz - 0.1, 0.11, 0.3, 10, 0.8);
    for (let i = 0; i < 4; i++)
      b.sphere(
        i % 2 ? 'flower1' : 'flower2',
        bx + s * 1.45 + (i - 1.5) * 0.08,
        1.72 + (i % 2) * 0.08,
        tz - 0.1,
        0.09,
        0.09,
        0.09,
        7,
      );
    // plates of fruit
    b.cyl('gold', bx + s * 0.75, 1.34, tz + 0.1, 0.26, 0.04, 14);
    for (let i = 0; i < 5; i++)
      b.sphere(
        i === 4 ? 'flower2' : 'flower3',
        bx + s * 0.75 + ((i % 2) - 0.5) * 0.14,
        1.45 + (i === 4 ? 0.1 : 0),
        tz + 0.1 + (Math.floor(i / 2) - 0.5) * 0.12,
        0.08,
        0.08,
        0.08,
        7,
      );
  }
  // (3) the merit box 功德箱 in front of the altar
  const M = HALL_MERIT_BOX;
  b.box(
    'brand',
    (M.x0 + M.x1) / 2,
    0.45,
    (M.z0 + M.z1) / 2,
    M.x1 - M.x0 - 0.1,
    0.9,
    M.z1 - M.z0 - 0.06,
  );
  b.box('gold', (M.x0 + M.x1) / 2, 0.92, (M.z0 + M.z1) / 2, M.x1 - M.x0, 0.06, M.z1 - M.z0);
  b.box('post', (M.x0 + M.x1) / 2, 0.955, (M.z0 + M.z1) / 2, 0.4, 0.02, 0.05);
  // (5) the 24 cushions
  for (const c of CUSHIONS) {
    b.cyl('flower2', c.x, 0, c.z, CUSHION_R, 0.12, 16);
    b.cyl('gold', c.x, 0.12, c.z, CUSHION_R * 0.82, 0.02, 16);
  }
  // banners (幡) by the altar
  for (const s of [-1, 1]) {
    b.box('awning', bx + s * 4.6, 3.6, H.z0 + 0.6, 0.55, 3.0, 0.03);
    b.box('gold', bx + s * 4.6, 2.05, H.z0 + 0.6, 0.6, 0.12, 0.04);
    b.box('gold', bx + s * 4.6, 5.1, H.z0 + 0.6, 0.7, 0.08, 0.06);
  }
}

/** Plaque signs (Hanzi, decorative — no pinyin, not read on their own, §7). */
function signMesh(
  text: string,
  w: number,
  h: number,
  fg: string,
  bg: string,
  font: string,
): Mesh | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = Math.max(64, Math.round((512 * h) / w));
  const g = c.getContext('2d');
  if (!g) return null;
  g.fillStyle = bg;
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = fg;
  g.lineWidth = c.height * 0.08;
  g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, c.width - g.lineWidth, c.height - g.lineWidth);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const size = Math.min(c.height * 0.66, (c.width * 0.86) / Math.max(1, text.length));
  g.font = `700 ${Math.round(size)}px ${font}`;
  g.fillText(text, c.width / 2, c.height / 2 + size * 0.04);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: t }));
}

/** The plaques: 福 on the gate (both faces), 大雄宝殿 over the hall's door, 功德箱 on the merit box. */
export function templeSigns(font: string): { meshes: Mesh[]; dispose: () => void } {
  const out: Mesh[] = [];
  const add = (text: string, w: number, h: number, x: number, y: number, z: number, ry = 0) => {
    const m = signMesh(text, w, h, '#f3c64b', '#1d2f5a', font);
    if (!m) return;
    m.position.set(x, y, z);
    m.rotation.y = ry;
    out.push(m);
  };
  const gp = paifangLayout(COURT_GATE.g).plaque;
  const gz = COURT_GATE.z;
  add('福', gp.w * 0.92, gp.h * 0.92, 0, gp.y, gz - gp.z - 0.01, Math.PI);
  add('福', gp.w * 0.92, gp.h * 0.92, 0, gp.y, gz + gp.z + 0.01);
  const H = COURT_HALL_SIZE;
  const hp = hallLayout(H.w, H.d).plaque;
  add('大雄宝殿', hp.w * 0.92, hp.h * 0.8, 0, hp.y, H.z + hp.z + 0.1);
  const M = HALL_MERIT_BOX;
  const mz = M.z1 - 0.02;
  const sign = signMesh('功德箱', 1.0, 0.34, '#f3c64b', '#9c2a22', font);
  if (sign) {
    sign.position.set((M.x0 + M.x1) / 2, 0.55, mz);
    out.push(sign);
  }
  return {
    meshes: out,
    dispose: () => {
      for (const m of out) {
        m.geometry.dispose();
        const mat = m.material as MeshBasicMaterial;
        mat.map?.dispose();
        mat.dispose();
      }
    },
  };
}

/** Decorative motion (§7 "Chuyển động trang trí"): still under reduced motion or a slow device (AC-15.4, AC-15.5). */
export interface TempleMotion {
  group: Group;
  /** V26-99 P2-2: the parts of each area (only the HV's area is drawn). */
  court: Group;
  hall: Group;
  tick(t: number): void;
  dispose(): void;
}

/** Incense smoke over both censers, lanterns swaying, candle flames, the court's bamboo groves swaying. */
/** The steps of `templeMotion` (V26-99 P2-2: one bamboo grove per step). */
export function* templeMotionSteps(
  material: (key: string) => Material,
): Generator<void, TempleMotion> {
  const group = new Group();
  const court = new Group();
  const hall = new Group();
  group.add(court, hall);
  /** The area a part at x belongs to (the hall is drawn apart, at x = HALL_X). */
  const areaOf = (x: number) => (x < HALL_X / 2 ? court : hall);
  const smokeMat = new MeshBasicMaterial({
    color: 0xe9e4dc,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const puffGeo = new SphereGeometry(1, 10, 8);
  const puffs: { m: Mesh; x: number; y: number; z: number; s: number; phase: number }[] = [];
  const smoke = (x: number, y: number, z: number, s: number) => {
    for (let i = 0; i < 6; i++) {
      const m = new Mesh(puffGeo, smokeMat);
      m.renderOrder = 2;
      areaOf(x).add(m);
      puffs.push({ m, x, y, z, s, phase: i / 6 });
    }
  };
  smoke(TEMPLE_POINTS.censer.x, 1.85, TEMPLE_POINTS.censer.z + 0.25, 1);
  smoke(TEMPLE_POINTS.buddha.x, 1.75, TEMPLE_POINTS.altar.z, 0.5);
  // red lanterns: two at the gate, four in the hall
  const lanternGeo = new SphereGeometry(1, 14, 10);
  const lanterns: { g: Group; phase: number }[] = [];
  const lantern = (x: number, y: number, z: number, s: number) => {
    const g = new Group();
    g.position.set(x, y, z);
    const cord = new Mesh(
      new PlaneGeometry(0.03, 0.5),
      new MeshBasicMaterial({ color: 0x3b2a1a, side: DoubleSide }),
    );
    cord.position.y = -0.25;
    const body = new Mesh(lanternGeo, material('awning'));
    body.scale.set(0.3 * s, 0.36 * s, 0.3 * s);
    body.position.y = -0.5 - 0.36 * s;
    const cap = new Mesh(lanternGeo, material('gold'));
    cap.scale.set(0.16 * s, 0.05 * s, 0.16 * s);
    cap.position.y = -0.5;
    const tassel = new Mesh(lanternGeo, material('gold'));
    tassel.scale.set(0.05 * s, 0.18 * s, 0.05 * s);
    tassel.position.y = -0.5 - 0.72 * s - 0.15 * s;
    g.add(cord, body, cap, tassel);
    areaOf(x).add(g);
    lanterns.push({ g, phase: lanterns.length * 1.7 });
  };
  for (const l of paifangLayout(COURT_GATE.g).lanterns)
    lantern(l.x, l.y + 0.5, COURT_GATE.z + l.z, 1.1);
  // the bamboo groves of the court, each swaying as a whole from its foot (V26-67, §7 "Sân chùa" #4)
  const groves: { g: Group; phase: number }[] = [];
  for (const [i, c] of [...COURT_BAMBOO, ...HALL_SIDE_BAMBOO].entries()) {
    const pb = new Builder();
    bambooGrove(pb, seeded(31 + i * 17), c.r, 4.4, 11);
    const g = new Group();
    for (const m of pb.meshes(material)) {
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    }
    g.position.set(c.x, 0, c.z);
    areaOf(c.x).add(g);
    groves.push({ g, phase: i * 0.9 });
    yield;
  }
  for (const c of HALL_COLUMNS)
    lantern(c.x + (c.x < HALL_X ? 1.4 : -1.4), HALL_WALL_H - 0.7, c.z, 1.3);
  // candle flames on the altar
  const flameMat = new MeshBasicMaterial({ color: 0xffc94a });
  const flames: Mesh[] = [];
  for (const s of [-1, 1]) {
    const f = new Mesh(lanternGeo, flameMat);
    f.position.set(TEMPLE_POINTS.buddha.x + s * 2.2, 1.95, TEMPLE_POINTS.altar.z);
    f.scale.set(0.05, 0.11, 0.05);
    areaOf(f.position.x).add(f);
    flames.push(f);
  }
  return {
    group,
    court,
    hall,
    tick(t) {
      for (const p of puffs) {
        const k = (t * 0.25 + p.phase) % 1;
        p.m.position.set(p.x + Math.sin((k + p.phase) * 6) * 0.12 * p.s, p.y + k * 1.6 * p.s, p.z);
        const r = (0.08 + k * 0.22) * p.s;
        p.m.scale.set(r, r, r);
      }
      smokeMat.opacity = 0.42;
      for (const l of lanterns) l.g.rotation.z = 0.06 * Math.sin(t * 1.3 + l.phase);
      for (const b of groves) {
        b.g.rotation.z = 0.025 * Math.sin(t * 1.1 + b.phase);
        b.g.rotation.x = 0.018 * Math.sin(t * 0.8 + b.phase * 1.7);
      }
      for (const [i, f] of flames.entries()) {
        const k = 1 + 0.12 * Math.sin(t * 9 + i * 2);
        f.scale.set(0.05, 0.11 * k, 0.05);
      }
    },
    dispose() {
      puffGeo.dispose();
      lanternGeo.dispose();
      smokeMat.dispose();
      flameMat.dispose();
      for (const b of groves) b.g.traverse((o) => o instanceof Mesh && o.geometry.dispose());
      group.traverse((o) => {
        if (o instanceof Mesh && o.geometry instanceof PlaneGeometry) {
          o.geometry.dispose();
          (o.material as Material).dispose();
        }
      });
    },
  };
}

/** Frees the shared shapes (the scene's dispose). */
export function disposeTempleShapes(): void {
  if (!shapes) return;
  shapes.cyl.dispose();
  shapes.ball.dispose();
  shapes.halo.dispose();
  shapes.aura.dispose();
  shapes = null;
}

/** The courtyard of S32 in one go (`courtSteps`). */
export function buildCourt(b: Builder): void {
  const steps = courtSteps(b);
  while (!steps.next().done);
}

/** The main hall of S32 in one go (`hallSteps`). */
export function buildHall(b: Builder): void {
  const steps = hallSteps(b);
  while (!steps.next().done);
}

/** The temple's decorative motion in one go (`templeMotionSteps`). */
export function templeMotion(material: (key: string) => Material): TempleMotion {
  const steps = templeMotionSteps(material);
  for (;;) {
    const s = steps.next();
    if (s.done) return s.value;
  }
}
