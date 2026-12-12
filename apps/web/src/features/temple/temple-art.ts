/**
 * 024 S32 — the temple drawn procedurally (spec §7 "Chánh điện"; NFR-1: no model files), on the plan of `@sat/shared`
 * temple.ts. V26-101 (owner 2026-12-05): S32 opens straight inside, so only the main hall is drawn — the courtyard (gate,
 * censer, court bamboo and lanterns, the hall's facade) is gone. The main hall: the golden Buddha seated on a lotus with a
 * halo, the altar with candles, a censer, flowers and fruit, the merit box 功德箱, red columns, lanterns and banners, warm
 * light, a wooden floor and 24 cushions, the temple grounds beside it (V26-85). Loaded only by the lazy 3D chunk. Local frame: x right, z towards the camera, ground at y = 0.
 */
import {
  CUSHIONS,
  CUSHION_R,
  HALL_ALTAR,
  HALL_COLUMNS,
  HALL_MERIT_BOX,
  HALL_X,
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
import { type Builder, tex } from '../village/city-art';
import { buildBuddha } from './temple-buddha';
import { bambooGrove, compoundWall, stoneLantern } from './temple-model';

/** Height of the hall's back wall (the camera keeps it in view). */
export const HALL_WALL_H = 6.4;

/** A coniferous tree (tùng / bách): trunk and stacked cones. */
function pine(b: Builder, x: number, z: number, s = 1) {
  b.cyl('trunk', x, 0, z, 0.12 * s, 0.9 * s, 8);
  for (let i = 0; i < 3; i++)
    b.cone('pine', x, (0.7 + i * 0.6) * s, z, (0.85 - i * 0.22) * s, 1.0 * s, 10);
}

/** The bronze censer (香炉) of the altar: three legs, a round belly, a lid, incense sticks. */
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
 * V26-85: the temple grounds seen on both sides of the main hall (beyond its side walls) — a
 * flagstone walk along the hall with stone lanterns, a garden of grass with bamboo groves (still since V26-102),
 * the red compound wall with its tiled cap, and pines on the hillside beyond. Decorative only: nothing there is walkable.
 */
const HALL_SIDE_BAMBOO: readonly (RoomPoint & { r: number })[] = [-1, 1].flatMap((s) => [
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
    // a censer-less garden: low shrubs between the bamboo groves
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
  // the bamboo groves, standing still (V26-102: no swaying)
  for (const [i, c] of HALL_SIDE_BAMBOO.entries()) {
    b.push(c.x, 0, c.z);
    bambooGrove(b, seeded(31 + i * 17), c.r, 4.4, 11);
    b.pop();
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

/** The plaque 功德箱 on the merit box (V26-101: the gate's 福 and the facade's 大雄宝殿 went with the courtyard). */
export function templeSigns(font: string): { meshes: Mesh[]; dispose: () => void } {
  const out: Mesh[] = [];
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

/** Incense smoke over the altar's censer, lanterns swaying, candle flames (V26-102: the bamboo no longer sways). */
/** The steps of `templeMotion` (V26-99 P2-2). */
export function* templeMotionSteps(
  material: (key: string) => Material,
): Generator<void, TempleMotion> {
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
  smoke(TEMPLE_POINTS.buddha.x, 1.75, TEMPLE_POINTS.altar.z, 0.5);
  // red lanterns: four in the hall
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
  // the main thread back once the smoke is made (V26-99 P2-2)
  yield;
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
