/**
 * 024 S32 — the temple drawn procedurally (spec §7 "Sân chùa", "Chánh điện"; NFR-1: no model files). Two areas of one
 * plan (`@sat/shared` temple.ts): the courtyard (gate, flagstones, bronze censer with incense, bell and drum towers,
 * pines, stone lanterns, the main hall's facade with red columns, double eaves and the plaque 大雄宝殿) and, apart, the
 * main hall (the golden Buddha seated on a lotus with a halo, the altar with candles, a censer, flowers and fruit, the
 * merit box 功德箱, red columns, lanterns and banners, warm light, a wooden floor and 24 cushions). Loaded only by the
 * lazy 3D chunk. Local frame: x right, z towards the camera, ground at y = 0.
 */
import {
  COURT_HALL,
  COURT_LANTERNS,
  COURT_TREES,
  CUSHIONS,
  CUSHION_R,
  HALL_ALTAR,
  HALL_COLUMNS,
  HALL_MERIT_BOX,
  HALL_X,
  TEMPLE_COURT,
  TEMPLE_HALL,
  TEMPLE_POINTS,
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
import { type Builder, tex, unitBox } from '../village/city-art';

/** Height of the hall's back wall (the camera keeps it in view). */
export const HALL_WALL_H = 6.4;
/** Height of the court's facade roof ridge. */
export const COURT_BACK_H = 5.2;

const X = new Vector3(1, 0, 0);
const Z = new Vector3(0, 0, 1);
const q = (axis: Vector3, a: number) => new Quaternion().setFromAxisAngle(axis, a);

/** A tilted box (flying eaves, roof slopes). */
function tilted(
  b: Builder,
  key: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  rx: number,
  rz = 0,
): void {
  const rot = q(X, rx).multiply(q(Z, rz));
  b.add(key, unitBox(), new Matrix4().compose(new Vector3(x, y, z), rot, new Vector3(w, h, d)));
}

/**
 * A Chinese hip-and-gable roof: two slopes, a ridge, and corners swept up (飞檐). `w` × `d` is the eave's footprint;
 * `y` its lower edge.
 */
function roof(
  b: Builder,
  key: string,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
) {
  const slope = Math.atan2(h, d / 2);
  const len = Math.hypot(h, d / 2);
  for (const s of [-1, 1])
    tilted(b, key, x, y + h / 2, z + (s * d) / 4, w, 0.12, len + 0.05, s * slope);
  // ridge and its two upturned ends
  b.box('roof2', x, y + h + 0.05, z, w * 0.82, 0.16, 0.2);
  for (const s of [-1, 1])
    tilted(b, 'roof2', x + s * w * 0.41, y + h + 0.16, z, 0.16, 0.3, 0.18, 0, -s * 0.5);
  // the four swept-up eave corners
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      tilted(
        b,
        key,
        x + sx * (w / 2 + 0.05),
        y + 0.12,
        z + sz * (d / 2 + 0.05),
        0.55,
        0.1,
        0.3,
        -sz * 0.15,
        -sx * 0.55,
      );
}

/** A row of red columns on a stone base. */
function columns(b: Builder, xs: readonly number[], z: number, y: number, h: number, r = 0.16) {
  for (const x of xs) {
    b.cyl('stone', x, y, z, r * 1.5, 0.12, 10);
    b.cyl('brand', x, y + 0.12, z, r, h - 0.12, 12);
  }
}

/** A coniferous tree (tùng / bách): trunk and stacked cones. */
function pine(b: Builder, x: number, z: number, s = 1) {
  b.cyl('trunk', x, 0, z, 0.12 * s, 0.9 * s, 8);
  for (let i = 0; i < 3; i++)
    b.cone('pine', x, (0.7 + i * 0.6) * s, z, (0.85 - i * 0.22) * s, 1.0 * s, 10);
}

/** A stone lantern (石灯笼): base, post, light box, small roof. */
function stoneLantern(b: Builder, x: number, z: number) {
  b.box('stone', x, 0.08, z, 0.42, 0.16, 0.42);
  b.cyl('stone', x, 0.16, z, 0.08, 0.6, 8);
  b.box('stone', x, 0.82, z, 0.34, 0.06, 0.34);
  b.box('lamp', x, 0.98, z, 0.24, 0.26, 0.24);
  b.cone('stone', x, 1.11, z, 0.3, 0.26, 4, Math.PI / 4);
  b.sphere('stone', x, 1.4, z, 0.05);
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

/** A two-storey pavilion (bell or drum tower) with its instrument in the open upper storey. */
function tower(b: Builder, x: number, z: number, drum: boolean) {
  b.box(tex('stone', 'paving'), x, 0.3, z, 2.6, 0.6, 2.6, 0, 0.6);
  b.box('brand', x, 0.6 + 0.8, z, 2.2, 1.6, 2.2);
  b.box('door', x, 0.6 + 0.6, z + 1.11, 0.7, 1.2, 0.02);
  roof(b, tex('roof5', 'tiles'), x, 2.2, z, 2.9, 2.9, 0.5);
  const top = 2.75;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) b.cyl('brand', x + sx * 0.9, top, z + sz * 0.9, 0.09, 1.3, 8);
  b.box('wood', x, top + 0.05, z, 2.0, 0.08, 2.0);
  if (drum) {
    // the drum lying on its stand, its skin towards the court
    b.box('timber', x, top + 0.3, z, 0.9, 0.4, 0.3);
    b.add(
      'brand',
      unitBoxCyl(),
      new Matrix4().compose(
        new Vector3(x, top + 0.75, z),
        q(X, Math.PI / 2),
        new Vector3(0.45, 0.6, 0.45),
      ),
    );
    for (const s of [-1, 1])
      b.add(
        'court',
        unitBoxCyl(),
        new Matrix4().compose(
          new Vector3(x, top + 0.75, z + s * 0.31),
          q(X, Math.PI / 2),
          new Vector3(0.42, 0.02, 0.42),
        ),
      );
  } else {
    // the bronze bell hanging from a beam
    b.box('timber', x, top + 1.15, z, 1.4, 0.1, 0.12);
    b.cyl('gold', x, top + 0.35, z, 0.36, 0.7, 14, 0.75);
    b.sphere('gold', x, top + 1.05, z, 0.27, 0.12, 0.27);
  }
  roof(b, tex('roof5', 'tiles'), x, top + 1.3, z, 2.7, 2.7, 0.7);
}

/** Shared shapes added through `Builder.add` (copied into the batches; built once). */
let shapes: { cyl: CylinderGeometry; ball: SphereGeometry; halo: TorusGeometry; aura: TorusGeometry } | null =
  null;
function shape(): NonNullable<typeof shapes> {
  shapes ??= {
    cyl: new CylinderGeometry(1, 1, 1, 20),
    ball: new SphereGeometry(1, 10, 8),
    halo: new TorusGeometry(1.0, 0.08, 8, 40),
    aura: new TorusGeometry(1.75, 0.07, 8, 48),
  };
  return shapes;
}
/** A unit cylinder (radius 1, height 1, centred) for rotated drums. */
const unitBoxCyl = () => shape().cyl;

/** The courtyard of S32 (§7 "Sân chùa"). */
export function buildCourt(b: Builder): void {
  const C = TEMPLE_COURT;
  // the hillside around and the flagstones of the court
  b.box(tex('grass', 'grass'), 0, -0.06, 0, C.x1 - C.x0 + 10, 0.1, C.z1 - C.z0 + 10, 0, 0.3);
  b.box(tex('paving', 'paving'), 0, 0, 0, C.x1 - C.x0, 0.02, C.z1 - C.z0, 0, 0.45);
  // the stone path from the gate to the hall
  b.box(tex('stone', 'paving'), 0, 0.015, 1.8, 2.2, 0.02, 10.4, 0, 0.6);
  // red walls with tiled caps: both sides, the back, and low on both sides of the gate (the camera looks over them)
  for (const s of [-1, 1]) {
    b.box('brand', s * (C.x1 - 0.15), 1.0, 0, 0.3, 2.0, C.z1 - C.z0);
    b.box(tex('roof5', 'tiles'), s * (C.x1 - 0.15), 2.05, 0, 0.6, 0.14, C.z1 - C.z0 + 0.3);
    b.box('brand', s * 5.6, 0.35, C.z1 - 0.15, 6.8, 0.7, 0.3);
    b.box(tex('roof5', 'tiles'), s * 5.6, 0.76, C.z1 - 0.15, 7.0, 0.12, 0.5);
  }
  b.box('brand', 0, 1.0, C.z0 + 0.15, C.x1 - C.x0, 2.0, 0.3);
  // (1) the gate (山门) seen from inside: three bays, red columns, a swept roof, the plaque over the middle bay
  columns(b, [-2.4, -0.9, 0.9, 2.4], C.z1 - 0.1, 0, 2.0, 0.13);
  b.box('brand', 0, 2.05, C.z1 - 0.1, 5.2, 0.24, 0.5);
  b.box('gold', 0, 2.2, C.z1 - 0.1, 5.3, 0.06, 0.55);
  roof(b, tex('gold', 'tiles'), 0, 2.25, C.z1 - 0.1, 6.2, 1.6, 0.7);
  // (3) the censer in the middle of the court
  censer(b, TEMPLE_POINTS.censer.x, TEMPLE_POINTS.censer.z, 1.25);
  // (4) the bell tower (left) and the drum tower (right), seen from the gate towards the hall
  tower(b, TEMPLE_POINTS.bellTower.x, TEMPLE_POINTS.bellTower.z, false);
  tower(b, TEMPLE_POINTS.drumTower.x, TEMPLE_POINTS.drumTower.z, true);
  // (5) pines and stone lanterns
  for (const t of COURT_TREES) pine(b, t.x, t.z, 1.15);
  for (const l of COURT_LANTERNS) stoneLantern(b, l.x, l.z);
  // (6) the main hall at the end of the court: platform, steps, red columns, lattice doors, double eaves
  const H = COURT_HALL;
  const hw = H.x1 - H.x0;
  const hz = (H.z0 + H.z1) / 2;
  b.box(tex('stone', 'paving'), 0, 0.25, hz, hw + 0.4, 0.5, H.z1 - H.z0, 0, 0.5);
  for (let i = 0; i < 3; i++)
    b.box('stone', 0, 0.08 + i * 0.14, H.z1 + 0.32 - i * 0.18, 3.2, 0.16, 0.24);
  for (const s of [-1, 1]) b.box('stone', s * 1.75, 0.3, H.z1 + 0.15, 0.2, 0.6, 0.5);
  b.box('brand', 0, 0.5 + 1.25, hz - 0.5, hw - 1.4, 2.5, 2.0);
  for (let i = 0; i < 5; i++) {
    const x = -2.4 + i * 1.2;
    b.box('door', x, 0.5 + 1.1, hz + 0.52, 1.0, 2.0, 0.04);
    for (let k = 0; k < 4; k++) b.box('gold', x, 0.75 + k * 0.45, hz + 0.55, 0.9, 0.03, 0.02);
  }
  columns(
    b,
    [-5.6, -4.0, -2.4, -0.8, 0.8, 2.4, 4.0, 5.6].filter((x) => Math.abs(x) > 0.5),
    H.z1 - 0.35,
    0.5,
    2.5,
    0.15,
  );
  columns(b, [-0.8, 0.8], H.z1 - 0.35, 0.5, 2.5, 0.15);
  b.box('brand', 0, 3.05, H.z1 - 0.35, hw - 0.2, 0.22, 0.3);
  b.box('gold', 0, 3.2, H.z1 - 0.35, hw, 0.06, 0.35);
  roof(b, tex('gold', 'tiles'), 0, 3.15, hz, hw + 1.6, H.z1 - H.z0 + 1.4, 0.7);
  b.box('brand', 0, 4.0, hz - 0.2, hw - 3, 0.6, 1.8);
  roof(b, tex('gold', 'tiles'), 0, 4.25, hz - 0.2, hw - 1.4, 2.8, 0.9);
  // the pearl and two dragons' heads on the ridge
  b.sphere('flower3', 0, 5.32, hz - 0.2, 0.16);
  for (const s of [-1, 1]) b.sphere('gold', s * 0.5, 5.28, hz - 0.2, 0.12, 0.1, 0.18);
  // outside the walls: a few pines peeking over (the hillside)
  for (const [x, z] of [
    [-11.5, -4],
    [11.5, -3],
    [-12, 3.5],
    [12, 4.5],
    [-6, -9.5],
    [6.5, -9.8],
  ] as const)
    pine(b, x, z, 1.4);
}

/** The main hall of S32 (§7 "Chánh điện"). */
export function buildHall(b: Builder): void {
  const H = TEMPLE_HALL;
  const w = H.x1 - H.x0;
  const d = H.z1 - H.z0;
  // (6) wooden floor, warm walls; the front wall stays low for the camera
  b.box('stone', HALL_X, -0.06, 0, w + 8, 0.1, d + 8);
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
  // (1) the Buddha seated in meditation on a lotus, a halo behind
  const bx = TEMPLE_POINTS.buddha.x;
  const bz = TEMPLE_POINTS.buddha.z;
  const base = 0.6;
  b.cyl('stone', bx, base, bz, 1.4, 0.3, 24);
  b.cyl('flower1', bx, base + 0.3, bz, 1.3, 0.55, 24);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    b.add(
      i % 2 ? 'flower1' : 'blossom',
      shape().ball,
      new Matrix4().compose(
        new Vector3(bx + Math.cos(a) * 1.25, base + 0.92, bz + Math.sin(a) * 1.25),
        q(new Vector3(-Math.sin(a), 0, Math.cos(a)), 0.5),
        new Vector3(0.32, 0.28, 0.16),
      ),
    );
  }
  // the statue with its lotus is over three standing chibis tall (§7 "Chánh điện" #1)
  const seat = base + 0.95;
  // crossed legs, robe, torso, shoulders
  b.sphere('gold', bx, seat + 0.38, bz + 0.15, 1.25, 0.42, 0.9, 20);
  b.cyl('gold', bx, seat + 0.5, bz, 0.78, 1.7, 20, 0.72);
  b.sphere('gold', bx, seat + 2.2, bz, 0.72, 0.42, 0.58, 18);
  // hands resting in the lap (dhyāna mudrā)
  b.sphere('gold', bx, seat + 0.78, bz + 0.62, 0.42, 0.14, 0.22, 14);
  for (const s of [-1, 1]) {
    tilted(b, 'gold', bx + s * 0.78, seat + 1.45, bz + 0.25, 0.32, 1.3, 0.34, -0.35, s * 0.25);
  }
  // head, hair curls, ushnisha, long ears
  b.sphere('gold', bx, seat + 2.75, bz, 0.52, 0.6, 0.52, 20);
  b.sphere('roof4', bx, seat + 3.02, bz - 0.05, 0.5, 0.36, 0.5, 18);
  b.sphere('roof4', bx, seat + 3.38, bz - 0.05, 0.2, 0.2, 0.2, 12);
  for (const s of [-1, 1]) b.sphere('gold', bx + s * 0.52, seat + 2.65, bz, 0.08, 0.26, 0.12, 10);
  // closed eyes, the ūrṇā
  for (const s of [-1, 1]) b.box('trim', bx + s * 0.18, seat + 2.78, bz + 0.5, 0.16, 0.025, 0.02);
  b.sphere('flower3', bx, seat + 2.92, bz + 0.5, 0.035);
  // the halo behind the head and the body
  b.add(
    'gold',
    shape().halo,
    new Matrix4().compose(
      new Vector3(bx, seat + 2.75, bz - 0.6),
      new Quaternion(),
      new Vector3(1, 1, 1),
    ),
  );
  b.add(
    'lamp',
    shape().aura,
    new Matrix4().compose(
      new Vector3(bx, seat + 1.8, bz - 0.7),
      new Quaternion(),
      new Vector3(1, 1.05, 1),
    ),
  );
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
    b.cyl('flower2', c.x, 0, c.z, CUSHION_R, 0.12, 20);
    b.cyl('gold', c.x, 0.12, c.z, CUSHION_R * 0.82, 0.02, 20);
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

/** The plaques: 安乐寺 on the gate (both faces), 大雄宝殿 over the hall's door, 功德箱 on the merit box. */
export function templeSigns(font: string): { meshes: Mesh[]; dispose: () => void } {
  const out: Mesh[] = [];
  const add = (text: string, w: number, h: number, x: number, y: number, z: number, ry = 0) => {
    const m = signMesh(text, w, h, '#f3c64b', '#1d2f5a', font);
    if (!m) return;
    m.position.set(x, y, z);
    m.rotation.y = ry;
    out.push(m);
  };
  const gz = TEMPLE_COURT.z1 - 0.1;
  add('安乐寺', 1.6, 0.5, 0, 2.06, gz - 0.27, Math.PI);
  add('安乐寺', 1.6, 0.5, 0, 2.06, gz + 0.27);
  add('大雄宝殿', 2.4, 0.55, 0, 3.05, COURT_HALL.z1 - 0.18);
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
  tick(t: number): void;
  dispose(): void;
}

/** Incense smoke over both censers, lanterns swaying, candle flames, the court's pines swaying. */
export function templeMotion(material: (key: string) => Material): TempleMotion {
  const group = new Group();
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
      group.add(m);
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
    group.add(g);
    lanterns.push({ g, phase: lanterns.length * 1.7 });
  };
  for (const s of [-1, 1]) lantern(s * 1.65, 2.05, TEMPLE_COURT.z1 - 0.1, 1);
  for (const c of HALL_COLUMNS)
    lantern(c.x + (c.x < HALL_X ? 1.4 : -1.4), HALL_WALL_H - 0.7, c.z, 1.3);
  // candle flames on the altar
  const flameMat = new MeshBasicMaterial({ color: 0xffc94a });
  const flames: Mesh[] = [];
  for (const s of [-1, 1]) {
    const f = new Mesh(lanternGeo, flameMat);
    f.position.set(TEMPLE_POINTS.buddha.x + s * 2.2, 1.95, TEMPLE_POINTS.altar.z);
    f.scale.set(0.05, 0.11, 0.05);
    group.add(f);
    flames.push(f);
  }
  return {
    group,
    tick(t) {
      for (const p of puffs) {
        const k = (t * 0.25 + p.phase) % 1;
        p.m.position.set(p.x + Math.sin((k + p.phase) * 6) * 0.12 * p.s, p.y + k * 1.6 * p.s, p.z);
        const r = (0.08 + k * 0.22) * p.s;
        p.m.scale.set(r, r, r);
      }
      smokeMat.opacity = 0.42;
      for (const l of lanterns) l.g.rotation.z = 0.06 * Math.sin(t * 1.3 + l.phase);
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
