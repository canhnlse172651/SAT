/**
 * V26-69 (owner 2026-12-01) — the town's civic places, so that the map is not only rows of houses: the landmark
 * "Nhà sinh hoạt cộng đồng" (#18, an item: a domed hall with a portico and two wings at the back of a forecourt with a
 * fountain and flags), and, each on a block of its own, the clock-tower square, two public gardens, a playground, a
 * basketball court, the bus station, a car park, the library, the school, the fire station, the police station, plus
 * bus shelters on the sidewalks. Where every solid part stands comes from `@sat/shared` (`CIVIC_LAYOUTS`, `ITEM_PLANS`) —
 * the same plan the walk keeps clear of; trees, beds, hedges and benches of these places are drawn with the town.
 * Static, procedural, no motion; front = +z (the street side the camera sees). Lazy chunk with `city-scene.ts`.
 */
import {
  CanvasTexture,
  Group,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  Vector3,
} from 'three';
import {
  CIVIC_LAYOUTS,
  type CivicBox,
  type CivicDisc,
  type CivicLayout,
  seeded,
} from '@sat/shared';
import {
  type Animated,
  Builder,
  type ItemArt,
  type Palette,
  type PaletteKey,
  tex,
  unitBox,
  unitCyl,
  windowAt,
} from './city-art';
import { signMesh, tilted, wheels } from './city-places';
import { SIGN_PX, type SignAtlas } from './sign-atlas';

export interface CivicContext {
  group: Group;
  p: Palette;
  material: (key: string) => Material;
  /** CSS font family of the Latin signs. */
  font: string;
  /** CSS font family of the Hanzi signs (V26-70: the hospital's 医院 / 药店); the Latin one when missing. */
  hanFont?: string;
  /** V26-70: where a moving part goes (the farm windmill's sails) — the scene turns them, never under reduced motion. */
  animated?: Animated[];
  anisotropy: number;
  /** V26-99 P1-3: the scene's sign atlas (signs and the clock faces drawn into it). */
  atlas?: SignAtlas;
}

/** Ground of the blocks (kerb slab + paving) and the height the civic pads sit at. */
export const GROUND = 0.075;

/* ---------- small shared pieces ---------- */

/** A Latin sign facing +z (turned by `ry`) at (x, y, z) of the group. */
export function sign(
  ctx: CivicContext,
  text: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  fg: PaletteKey | 'white',
  bg: PaletteKey,
  ry = 0,
  font = ctx.font,
): void {
  const col = (k: PaletteKey | 'white') => (k === 'white' ? '#ffffff' : ctx.p[k].getStyle());
  const m = signMesh(text, w, h, col(fg), col(bg), font, ctx.anisotropy, ctx.atlas);
  if (!m) return;
  m.position.set(x, y, z);
  m.rotation.y = ry;
  ctx.group.add(m);
}

/** A thin pad over the ground of a rect (centre, size), its top a hair above the paving. */
export function pad(
  b: Builder,
  key: string,
  x: number,
  z: number,
  w: number,
  d: number,
  lift = 0,
  uv = 0.5,
  ground = GROUND,
): void {
  b.box(key, x, ground - 0.0015 + lift, z, w, 0.004, d, 0, uv);
}

/** A five-pointed star in the plane z = const, facing +z. */
function star(b: Builder, key: string, cx: number, cy: number, z: number, r: number): void {
  const pts: Vector3[] = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.382 : r;
    pts.push(new Vector3(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z));
  }
  const c = new Vector3(cx, cy, z);
  for (let i = 0; i < 10; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % 10];
    if (p && q) b.tri(key, c, p, q);
  }
}

/** A flagpole at (x, z) of the frame with the national flag (red, gold star) hanging to +x, seen from +z. */
export function flagpole(b: Builder, x: number, z: number, h: number): void {
  b.cyl('stone', x, 0, z, 0.12, 0.12, 10);
  b.cyl('frame', x, 0, z, 0.04, h, 8);
  b.sphere('gold', x, h + 0.04, z, 0.065, 0.065, 0.065, 8);
  const fx = x + 0.38;
  const fy = h - 0.27;
  b.box('brand', fx, fy, z, 0.72, 0.48, 0.02);
  star(b, 'gold', fx, fy, z + 0.012, 0.15);
}

/** A flat roof with a parapet over a w × d box whose walls end at y. */
function flatRoof(b: Builder, w: number, d: number, y: number, key: PaletteKey = 'roof5'): void {
  b.box(key, 0, y + 0.05, 0, w + 0.12, 0.1, d + 0.12);
  b.box('frame', 0, y + 0.16, d / 2 + 0.03, w + 0.12, 0.14, 0.06);
  b.box('frame', 0, y + 0.16, -d / 2 - 0.03, w + 0.12, 0.14, 0.06);
  b.box('frame', w / 2 + 0.03, y + 0.16, 0, 0.06, 0.14, d + 0.12);
  b.box('frame', -w / 2 - 0.03, y + 0.16, 0, 0.06, 0.14, d + 0.12);
}

/** A gable roof with its ridge along x over a w × d box whose walls end at y (overhang `o`). */
function gableX(
  b: Builder,
  key: string,
  wallKey: string,
  w: number,
  d: number,
  y: number,
  rise: number,
  o = 0.15,
): void {
  const x0 = -w / 2 - o;
  const x1 = w / 2 + o;
  const zf = d / 2 + o;
  const uv: [number, number][] = [
    [0, 0],
    [w, 0],
    [w, 1],
    [0, 1],
  ];
  b.quad(
    key,
    new Vector3(x0, y, zf),
    new Vector3(x1, y, zf),
    new Vector3(x1, y + rise, 0),
    new Vector3(x0, y + rise, 0),
    uv,
  );
  b.quad(
    key,
    new Vector3(x1, y, -zf),
    new Vector3(x0, y, -zf),
    new Vector3(x0, y + rise, 0),
    new Vector3(x1, y + rise, 0),
    uv,
  );
  b.tri(
    wallKey,
    new Vector3(w / 2, y, d / 2),
    new Vector3(w / 2, y, -d / 2),
    new Vector3(w / 2, y + rise * (d / 2 / zf), 0),
  );
  b.tri(
    wallKey,
    new Vector3(-w / 2, y, -d / 2),
    new Vector3(-w / 2, y, d / 2),
    new Vector3(-w / 2, y + rise * (d / 2 / zf), 0),
  );
  b.box('frame', 0, y + rise + 0.02, 0, w + 2 * o, 0.06, 0.08);
}

/** A triangular pediment over the front at z, eaves at y, from −hw to hw, roofed back to z − depth. */
function pediment(
  b: Builder,
  hw: number,
  y: number,
  z: number,
  rise: number,
  depth: number,
  roof: string,
): void {
  b.tri('frame', new Vector3(-hw, y, z), new Vector3(hw, y, z), new Vector3(0, y + rise, z));
  const uv: [number, number][] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const zb = z - depth;
  b.quad(
    roof,
    new Vector3(-hw - 0.08, y - 0.03, zb),
    new Vector3(-hw - 0.08, y - 0.03, z + 0.06),
    new Vector3(0, y + rise + 0.03, z + 0.06),
    new Vector3(0, y + rise + 0.03, zb),
    uv,
  );
  b.quad(
    roof,
    new Vector3(hw + 0.08, y - 0.03, z + 0.06),
    new Vector3(hw + 0.08, y - 0.03, zb),
    new Vector3(0, y + rise + 0.03, zb),
    new Vector3(0, y + rise + 0.03, z + 0.06),
    uv,
  );
}

/** Rows of windows on the front face (z = half) of a box, at the heights `ys` and the offsets `us`. */
function frontWindows(
  b: Builder,
  us: readonly number[],
  ys: readonly number[],
  half: number,
  rng: () => number,
  shutters: PaletteKey | null = null,
): void {
  for (const y of ys) for (const u of us) windowAt(b, 'front', u, y, half, rng, shutters, false);
}
function sideWindows(
  b: Builder,
  us: readonly number[],
  ys: readonly number[],
  half: number,
  rng: () => number,
): void {
  for (const y of ys)
    for (const u of us) {
      windowAt(b, 'left', u, y, half, rng, null, false);
      windowAt(b, 'right', u, y, half, rng, null, false);
    }
}

/** A low fence of posts and two rails along each segment (world coordinates, ground y). */
export function fences(
  b: Builder,
  l: CivicLayout,
  h: number,
  post: PaletteKey,
  rail: PaletteKey,
  step = 0.4,
  ground = GROUND,
  postR = 0.025,
): void {
  for (const f of l.fences) {
    const dx = f.bx - f.ax;
    const dz = f.bz - f.az;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const ry = Math.atan2(-dz, dx);
    const mx = (f.ax + f.bx) / 2;
    const mz = (f.az + f.bz) / 2;
    for (const y of h > 1 ? [0.15, h * 0.5, h - 0.04] : [h * 0.45, h - 0.05])
      b.box(rail, mx, ground + y, mz, len, postR > 0.03 ? 0.07 : 0.04, 0.035, ry);
    const n = Math.max(1, Math.round(len / step));
    for (let i = 0; i <= n; i++)
      b.cyl(post, f.ax + (dx * i) / n, ground, f.az + (dz * i) / n, postR, h, 6);
  }
}

/** A simple car whose length runs along z, nose to +z. */
export function car(
  b: Builder,
  x: number,
  z: number,
  w: number,
  d: number,
  body: PaletteKey,
): void {
  b.push(x, GROUND, z);
  b.box(body, 0, 0.27, 0, w, 0.26, d);
  b.box(body, 0, 0.5, -0.08, w * 0.86, 0.22, d * 0.52);
  b.box('glass', 0, 0.5, -0.08, w * 0.88, 0.16, d * 0.5);
  b.box(body, 0, 0.62, -0.08, w * 0.86, 0.04, d * 0.5);
  b.box('flat:lamp', w * 0.3, 0.3, d / 2 + 0.005, 0.14, 0.06, 0.01);
  b.box('flat:lamp', -w * 0.3, 0.3, d / 2 + 0.005, 0.14, 0.06, 0.01);
  wheels(b, 0, 0, d * 0.32, w / 2 - 0.02, 0.13, 'z');
  b.pop();
}

/* ---------- the community house (#18): an item of its own ---------- */

/**
 * The landmark of the town in the item's frame (footprint `w` × `d` centred, steps included, front = +z): a podium with
 * wide steps, a central hall behind a portico of six columns under a pediment and the sign "NHÀ SINH HOẠT CỘNG ĐỒNG",
 * a drum with windows and a large dome with a lantern and a gold finial — the tallest roof of the town —, two
 * two-storey wings with rows of windows and flat roofs.
 */
export function buildCommunity(b: Builder, w: number, d: number, ctx: CivicContext): ItemArt {
  const rng = seeded(6901);
  const base = 0.3;
  const back = -d / 2;
  const front = d / 2 - 0.8; // the podium's front edge; the steps run out to d / 2
  // podium and steps
  b.box('stone', 0, base / 2, (back + front) / 2, w, base, front - back);
  b.box('kerb', 0, base + 0.01, (back + front) / 2, w + 0.04, 0.02, front - back + 0.04);
  for (let i = 0; i < 3; i++) {
    const h = (base * (3 - i)) / 3;
    b.box('stone', 0, h / 2, front + 0.13 + i * 0.26, 6.4 - i * 0.2, h, 0.27);
  }
  // the wings: two storeys, rows of windows, a band between the storeys, flat roofs
  const wingW = 3.5;
  const wingD = 5.2;
  const wingZ = back + 0.2 + wingD / 2;
  const wingH = 3.0;
  for (const sx of [-1, 1]) {
    const x = sx * (w / 2 - wingW / 2);
    b.push(x, base, wingZ);
    b.box('wall5', 0, wingH / 2, 0, wingW, wingH, wingD);
    b.box('frame', 0, 1.5, wingD / 2 + 0.02, wingW + 0.02, 0.1, 0.06);
    for (const sx2 of [-1, 1])
      b.box('frame', (sx2 * wingW) / 2, wingH / 2, wingD / 2, 0.12, wingH, 0.12);
    frontWindows(b, [-1.15, -0.38, 0.38, 1.15], [0.85, 2.25], wingD / 2, rng);
    sideWindows(b, [-1.7, -0.6, 0.5, 1.6], [0.85, 2.25], wingW / 2, rng);
    // V26-76: it faces west, the park — its back (seen by the camera) has windows too
    b.push(0, 0, 0, Math.PI);
    frontWindows(b, [-1.15, -0.38, 0.38, 1.15], [0.85, 2.25], wingD / 2, rng);
    b.pop();
    flatRoof(b, wingW, wingD, wingH);
    b.pop();
  }
  // the central hall, taller, its glass entrance behind the portico
  const hallW = w - 2 * wingW + 0.4;
  const hallD = 5.4;
  const hallZ = back + 0.1 + hallD / 2;
  const hallH = 4.0;
  const hallFront = hallZ + hallD / 2;
  b.push(0, base, hallZ);
  b.box('wall1', 0, hallH / 2, 0, hallW, hallH, hallD);
  b.box('frame', 0, hallH - 0.1, 0, hallW + 0.12, 0.2, hallD + 0.12);
  b.box('frame', 0, 1.25, hallD / 2 + 0.01, 2.8, 2.5, 0.04);
  b.box('glass', 0, 1.2, hallD / 2 + 0.03, 2.6, 2.3, 0.03);
  for (const u of [-0.65, 0, 0.65]) b.box('frame', u, 1.2, hallD / 2 + 0.05, 0.05, 2.3, 0.02);
  b.box('frame', 0, 1.9, hallD / 2 + 0.05, 2.6, 0.05, 0.02);
  for (const u of [-1.9, 1.9]) {
    b.box('frame', u, 2.6, hallD / 2 + 0.01, 0.6, 1.6, 0.04);
    b.box('glass', u, 2.6, hallD / 2 + 0.03, 0.46, 1.44, 0.03);
  }
  // V26-76: tall windows on the hall's back
  for (const u of [-1.6, -0.55, 0.55, 1.6]) {
    b.box('frame', u, 2.2, -hallD / 2 - 0.01, 0.6, 2.4, 0.04);
    b.box('glass', u, 2.2, -hallD / 2 - 0.03, 0.46, 2.24, 0.03);
  }
  b.pop();
  // the portico: six columns on bases with capitals, the entablature carrying the sign, the pediment
  const colZ = hallFront + 0.7;
  const colH = 3.4;
  for (let i = 0; i < 6; i++) {
    const x = -2.4 + i * 0.96;
    b.box('stone', x, base + 0.08, colZ, 0.42, 0.16, 0.42);
    b.cyl('frame', x, base + 0.16, colZ, 0.16, colH - 0.3, 14);
    b.box('frame', x, base + colH - 0.08, colZ, 0.4, 0.16, 0.4);
  }
  const entY = base + colH + 0.22;
  b.box('frame', 0, entY, (colZ + hallFront) / 2, 5.6, 0.44, colZ - hallFront + 0.6);
  b.box('primary', 0, entY, colZ + 0.31, 5.2, 0.34, 0.02);
  sign(ctx, 'NHÀ SINH HOẠT CỘNG ĐỒNG', 0, entY, colZ + 0.33, 5.0, 0.32, 'white', 'primary');
  pediment(
    b,
    2.85,
    entY + 0.22,
    colZ + 0.3,
    1.0,
    colZ + 0.3 - hallFront + 0.2,
    tex('roof4', 'roof'),
  );
  // a round emblem in the pediment
  b.cyl('gold', 0, entY + 0.42, colZ + 0.31, 0.24, 0.02, 20);
  // the drum with its windows, the dome, the lantern and the finial — above everything else in town
  const domeX = 0;
  const domeZ = hallZ;
  const drumY = base + hallH;
  b.cyl('wall5', domeX, drumY, domeZ, 1.8, 1.15, 28);
  b.cyl('frame', domeX, drumY + 1.15, domeZ, 1.95, 0.14, 28);
  b.cyl('frame', domeX, drumY, domeZ, 1.9, 0.12, 28);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x = domeX + Math.sin(a) * 1.81;
    const z = domeZ + Math.cos(a) * 1.81;
    b.box('glass', x, drumY + 0.6, z, 0.32, 0.62, 0.05, a);
    b.box(
      'frame',
      domeX + Math.sin(a + Math.PI / 12) * 1.83,
      drumY + 0.6,
      domeZ + Math.cos(a + Math.PI / 12) * 1.83,
      0.08,
      0.9,
      0.08,
      a,
    );
  }
  const domeY = drumY + 1.25;
  b.sphere('roof4', domeX, domeY, domeZ, 1.82, 1.95, 1.82, 28);
  // gold ribs: small studs along eight meridians
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    for (let j = 1; j <= 5; j++) {
      const t = (j / 6) * (Math.PI / 2);
      b.sphere(
        'gold',
        domeX + Math.sin(a) * Math.cos(t) * 1.84,
        domeY + Math.sin(t) * 1.97,
        domeZ + Math.cos(a) * Math.cos(t) * 1.84,
        0.05,
        0.05,
        0.05,
        6,
      );
    }
  }
  const lanternY = domeY + 1.85;
  b.cyl('frame', domeX, lanternY, domeZ, 0.36, 0.55, 12);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.box(
      'glass',
      domeX + Math.sin(a) * 0.37,
      lanternY + 0.3,
      domeZ + Math.cos(a) * 0.37,
      0.16,
      0.3,
      0.03,
      a,
    );
  }
  b.sphere('gold', domeX, lanternY + 0.6, domeZ, 0.4, 0.3, 0.4, 14);
  b.cone('gold', domeX, lanternY + 0.82, domeZ, 0.07, 0.75, 8);
  b.sphere('gold', domeX, lanternY + 1.6, domeZ, 0.07, 0.07, 0.07, 8);
  return { top: lanternY + 1.7, features: ['dome', 'portico', 'wings', 'communitySign'] };
}

/** A beam from (ax, ay) to (bx, by) in the plane z = const (a door's brace, a gable's trim), t thick, `depth` deep. */
export function beamXY(
  b: Builder,
  key: string,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  z: number,
  t: number,
  depth = 0.04,
): void {
  const len = Math.hypot(bx - ax, by - ay);
  b.add(
    key,
    unitBox(),
    new Matrix4().compose(
      new Vector3((ax + bx) / 2, (ay + by) / 2, z),
      new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.atan2(by - ay, bx - ax)),
      new Vector3(len, t, depth),
    ),
  );
}

/* ---------- V26-70: the hospital (conv6) — a landmark like the community house ---------- */

/**
 * "Bệnh viện & nhà thuốc" in the item's frame (footprint `w` × `d` centred, the entrance canopy included, front = +z):
 * a six-storey white tower with ribbons of blue glass, a cyan glass stair core, a lit red cross on a white panel above the
 * roof and a helipad; two three-storey pale wings — the pharmacy 药店 with its green cross in the west wing's ground
 * floor, the emergency entrance "CẤP CỨU" in the east wing's —; a glass lobby with the signs "BỆNH VIỆN" and 医院, a
 * wide canopy on slim columns over the drop-off and a ramp. The 022 §7 features of the old building are all kept.
 */
export function buildHospital(b: Builder, w: number, d: number, ctx: CivicContext): ItemArt {
  const rng = seeded(7006);
  const han = ctx.hanFont ?? ctx.font;
  const back = -d / 2;
  const plinth = 0.15;
  const storey = 1.1;
  // the tower
  const TW = 5.4;
  const TD = 4.4;
  const tz = back + TD / 2;
  const tFront = back + TD;
  const TH = plinth + 6 * storey;
  b.box('stone', 0, plinth / 2 - 0.04, back + 2.9, w, plinth + 0.08, 5.8);
  b.push(0, plinth, tz);
  b.box('wall5', 0, (TH - plinth) / 2, 0, TW, TH - plinth, TD);
  for (const sx of [-1, 1])
    b.box('frame', (sx * TW) / 2, (TH - plinth) / 2, TD / 2, 0.14, TH - plinth, 0.14);
  b.pop();
  // ribbons of glass: on the front from the third storey, on the sides above the wings
  for (let i = 2; i < 6; i++) {
    const y = plinth + i * storey + 0.58;
    b.box('glass', -0.3, y, tFront + 0.012, TW - 1.0, 0.56, 0.03);
    b.box('frame', -0.3, y - 0.34, tFront + 0.03, TW - 0.9, 0.06, 0.06);
    for (let k = -2; k <= 2; k++)
      b.box('frame', -0.3 + k * 0.9, y, tFront + 0.03, 0.04, 0.56, 0.02);
  }
  for (let i = 3; i < 6; i++) {
    const y = plinth + i * storey + 0.58;
    for (const sx of [-1, 1]) b.box('glass', sx * (TW / 2 + 0.012), y, tz, 0.03, 0.56, TD - 0.5);
  }
  // the cyan glass stair core on the tower's east edge, from the lobby's roof to above the parapet
  b.box('cyan', TW / 2 - 0.4, (2.0 + TH + 0.5) / 2, tFront + 0.12, 0.7, TH + 0.5 - 2.0, 0.26);
  for (let y = 2.4; y < TH + 0.3; y += 0.55)
    b.box('frame', TW / 2 - 0.4, y, tFront + 0.26, 0.72, 0.03, 0.02);
  flatRoofAt(b, 0, tz, TW, TD, TH);
  // the helipad: a dark disc with a white ring and an H
  const hz = tz - 0.5;
  b.cyl('post', -0.4, TH + 0.12, hz, 1.25, 0.06, 28);
  b.cyl('frame', -0.4, TH + 0.18, hz, 1.05, 0.01, 28);
  b.cyl('post', -0.4, TH + 0.185, hz, 0.95, 0.01, 28);
  b.box('frame', -0.4 - 0.3, TH + 0.2, hz, 0.12, 0.01, 0.8);
  b.box('frame', -0.4 + 0.3, TH + 0.2, hz, 0.12, 0.01, 0.8);
  b.box('frame', -0.4, TH + 0.2, hz, 0.6, 0.01, 0.12);
  // the red cross on its white panel above the roof's front edge, on two legs
  const cy = TH + 1.15;
  for (const sx of [-1, 1]) b.box('post', sx * 0.55, TH + 0.35, tFront - 0.3, 0.08, 0.5, 0.08);
  b.box('frame', 0, cy, tFront - 0.3, 1.6, 1.6, 0.14);
  b.box('flat:brand', 0, cy, tFront - 0.22, 1.2, 0.36, 0.03);
  b.box('flat:brand', 0, cy, tFront - 0.22, 0.36, 1.2, 0.03);
  // the wings: three storeys, pale walls, white floor bands, rows of windows, flat roofs
  const WW = (w - TW) / 2;
  const WD = 5.0;
  const wz = back + WD / 2;
  const wFront = back + WD;
  const WH = plinth + 3 * storey;
  for (const sx of [-1, 1]) {
    const x = sx * (TW / 2 + WW / 2);
    b.push(x, plinth, wz);
    b.box('wall6', 0, (WH - plinth) / 2, 0, WW, WH - plinth, WD);
    for (let i = 1; i < 3; i++) b.box('frame', 0, i * storey, WD / 2 + 0.02, WW + 0.02, 0.08, 0.05);
    for (const sx2 of [-1, 1])
      b.box('frame', (sx2 * WW) / 2, (WH - plinth) / 2, WD / 2, 0.12, WH - plinth, 0.12);
    frontWindows(b, [-1.4, -0.47, 0.47, 1.4], [storey + 0.55, 2 * storey + 0.55], WD / 2, rng);
    sideWindows(b, [-1.7, -0.6, 0.5, 1.6], [0.55, storey + 0.55, 2 * storey + 0.55], WW / 2, rng);
    b.pop();
    flatRoofAt(b, x, wz, WW, WD, WH);
  }
  // the pharmacy (west wing): a glass shop front, the green cross and 药店
  const px = -(TW / 2 + WW / 2);
  b.box('frame', px, plinth + 0.5, wFront + 0.015, WW - 0.5, 0.96, 0.05);
  b.box('glass', px, plinth + 0.5, wFront + 0.04, WW - 0.62, 0.86, 0.03);
  for (const u of [-0.8, 0, 0.8])
    b.box('frame', px + u, plinth + 0.5, wFront + 0.06, 0.04, 0.86, 0.02);
  b.box('flat:leaf', px - 1.2, plinth + 1.18, wFront + 0.07, 0.12, 0.38, 0.04);
  b.box('flat:leaf', px - 1.2, plinth + 1.18, wFront + 0.07, 0.38, 0.12, 0.04);
  sign(ctx, '药店', px + 0.25, plinth + 1.18, wFront + 0.08, 1.2, 0.3, 'white', 'leaf', 0, han);
  // the emergency entrance (east wing): a red band "CẤP CỨU", a wide door and a small canopy
  const ex = TW / 2 + WW / 2;
  b.box('frame', ex, plinth + 0.55, wFront + 0.015, 1.7, 1.1, 0.05);
  b.box('glass', ex, plinth + 0.52, wFront + 0.04, 1.5, 1.0, 0.03);
  b.box('frame', ex, plinth + 0.52, wFront + 0.06, 0.04, 1.0, 0.02);
  b.box('brand', ex, plinth + 1.35, wFront + 0.5, 2.3, 0.22, 1.0);
  for (const s2 of [-1, 1])
    b.cyl('frame', ex + s2 * 1.05, 0, wFront + 0.92, 0.045, plinth + 1.25, 8);
  sign(ctx, 'CẤP CỨU', ex, plinth + 1.35, wFront + 1.02, 1.5, 0.18, 'white', 'brand');
  // the glass lobby in front of the tower, its band carrying "BỆNH VIỆN" and 医院
  const LD = 1.4;
  const lz = tFront + LD / 2;
  const lFront = tFront + LD;
  const LW = 6.0;
  const LH = 1.9;
  b.box('stone', 0, plinth / 2 - 0.04, lz, LW + 0.2, plinth + 0.08, LD + 0.1);
  b.box('glass', 0, plinth + (LH - 0.4) / 2, lz, LW, LH - 0.4, LD);
  for (let k = -3; k <= 3; k++)
    b.box('frame', k * (LW / 6), plinth + (LH - 0.4) / 2, lFront + 0.01, 0.06, LH - 0.4, 0.04);
  b.box('frame', 0, plinth + LH - 0.2, lz, LW + 0.1, 0.4, LD + 0.1);
  sign(ctx, 'BỆNH VIỆN', -0.7, plinth + LH - 0.2, lFront + 0.07, 3.0, 0.3, 'brand', 'frame');
  sign(ctx, '医院', 1.75, plinth + LH - 0.2, lFront + 0.07, 1.0, 0.3, 'brand', 'frame', 0, han);
  b.box('door', 0, plinth + 0.62, lFront + 0.03, 1.3, 1.24, 0.02);
  b.box('glass', 0, plinth + 0.62, lFront + 0.04, 1.2, 1.16, 0.02);
  b.box('frame', 0, plinth + 0.62, lFront + 0.05, 0.03, 1.16, 0.02);
  // the canopy over the drop-off: a thin slab on slim columns with a cyan edge; the ramp beside the steps
  const cz = (lFront + d / 2) / 2;
  const cd = d / 2 - lFront;
  b.box('frame', 0, plinth + 2.0, cz - 0.05, 4.8, 0.12, cd + 0.1);
  b.box('cyan', 0, plinth + 2.0, d / 2 - 0.02, 4.84, 0.14, 0.04);
  for (const u of [-2.1, -0.8, 0.8, 2.1])
    b.cyl('frame', u, 0, d / 2 - 0.25, 0.06, plinth + 1.95, 10);
  b.box('stone', -0.6, 0.05, lFront + 0.25, 2.6, 0.1, 0.5);
  tilted(b, 'stone', 1.5, 0.08, lFront + 0.6, 0.8, 0.05, 1.2, -0.12);
  b.box('post', 1.92, 0.25, lFront + 0.6, 0.03, 0.04, 1.2);
  for (const v of [0.05, 1.15]) b.cyl('post', 1.92, 0, lFront + v, 0.02, 0.27, 6);
  return {
    top: cy + 0.9,
    featureBoxes: {
      tower: [0, TH / 2, tz, TW, TH, TD],
      redCross: [0, cy, tFront - 0.25, 1.6, 1.6, 0.2],
      helipad: [-0.4, TH + 0.15, hz, 2.5, 0.2, 2.5],
      hospitalSign: [-0.7, plinth + LH - 0.2, lFront + 0.07, 3.0, 0.3, 0.1],
      pharmacy: [px, plinth + 0.8, wFront + 0.05, WW - 0.3, 1.5, 0.2],
      canopy: [0, plinth + 2.0, cz - 0.05, 4.8, 0.2, cd + 0.1],
    },
    features: [
      'whiteBuilding3',
      'tower6',
      'wings',
      'redCross',
      'helipad',
      'sign',
      'canopy',
      'ramp',
      'emergency',
      'ambulance',
      'pharmacy',
      'greenCross',
    ],
  };
}

/** A flat roof with a parapet over a w × d box at (x, z) whose walls end at y (in the current frame). */
function flatRoofAt(b: Builder, x: number, z: number, w: number, d: number, y: number): void {
  b.push(x, 0, z);
  flatRoof(b, w, d, y);
  b.pop();
}

/* ---------- the civic places on their blocks ---------- */

export const boxOf = (l: CivicLayout, part: string): CivicBox[] =>
  l.boxes.filter((b) => b.part === part);
export const discOf = (l: CivicLayout, part: string): CivicDisc[] =>
  l.discs.filter((d) => d.part === part);
const centre = (l: CivicLayout) => ({
  cx: (l.r.x0 + l.r.x1) / 2,
  cz: (l.r.z0 + l.r.z1) / 2,
  w: l.r.x1 - l.r.x0,
  d: l.r.z1 - l.r.z0,
});

/** A round fountain: basin, water, a column with a bowl and a jet top. */
export function fountain(b: Builder, x: number, z: number, r: number): void {
  b.cyl('stone', x, GROUND, z, r, 0.36, 32);
  b.cyl('kerb', x, GROUND + 0.36, z, r + 0.04, 0.05, 32);
  b.disc('water', x, GROUND + 0.3, z, r - 0.14, 32);
  b.cyl('stone', x, GROUND, z, r * 0.16, 1.0, 12);
  b.cyl('stone', x, GROUND + 0.95, z, r * 0.42, 0.1, 20, 0.7);
  b.disc('water', x, GROUND + 1.05, z, r * 0.36, 20);
  b.cyl('stone', x, GROUND + 1.0, z, r * 0.07, 0.5, 8);
  b.sphere('water2', x, GROUND + 1.55, z, 0.12, 0.16, 0.12, 8);
}

function community(b: Builder, l: CivicLayout): void {
  const { x0, x1, z0, z1 } = l.r;
  // lawns along the sides (under the rows of trees) and behind the hall's wings, a darker paved axis to the steps
  pad(b, tex('grass', 'grass'), x0 + 0.95, (z0 + z1) / 2, 1.9, z1 - z0, 0, 0.4);
  pad(b, tex('grass', 'grass'), x1 - 0.95, (z0 + z1) / 2, 1.9, z1 - z0, 0, 0.4);
  const fz = discOf(l, 'fountain')[0];
  const doorZ = fz ? fz.z - fz.r - 2.0 : z0;
  pad(
    b,
    tex('cobble2', 'paving'),
    (x0 + x1) / 2,
    (doorZ + z1) / 2 + 0.6,
    3.2,
    z1 - doorZ + 0.6,
    0.0005,
  );
  for (const f of discOf(l, 'fountain')) {
    pad(b, tex('stone', 'paving'), f.x, f.z, 2 * f.r + 1.3, 2 * f.r + 1.3, 0.001);
    fountain(b, f.x, f.z, f.r);
  }
  for (const f of discOf(l, 'flag')) {
    b.push(f.x, GROUND, f.z);
    flagpole(b, 0, 0, 3.8);
    b.pop();
  }
}

/** The clock face, drawn in 256-px units (scaled by the caller). */
function drawClockFace(g: CanvasRenderingContext2D, ctx: CivicContext): void {
  g.fillStyle = ctx.p.gold.getStyle();
  g.beginPath();
  g.arc(128, 128, 126, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fffdf6';
  g.beginPath();
  g.arc(128, 128, 112, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = ctx.p.post.getStyle();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.lineWidth = i % 3 ? 4 : 9;
    g.beginPath();
    g.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92);
    g.lineTo(128 + Math.sin(a) * 106, 128 - Math.cos(a) * 106);
    g.stroke();
  }
  g.lineCap = 'round';
  const hand = (a: number, len: number, wd: number) => {
    g.lineWidth = wd;
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len);
    g.stroke();
  };
  hand((10 / 12) * Math.PI * 2 + (1 / 6) * (Math.PI / 6), 58, 10);
  hand((2 / 12) * Math.PI * 2, 86, 6);
  g.fillStyle = ctx.p.post.getStyle();
  g.beginPath();
  g.arc(128, 128, 9, 0, Math.PI * 2);
  g.fill();
}

function clockFace(ctx: CivicContext, size: number): Mesh | null {
  // V26-99 P1-3: drawn once into the sign atlas, the four faces share it
  if (ctx.atlas)
    return ctx.atlas.square('clock', SIGN_PX, size, (g) => {
      g.scale(SIGN_PX / 256, SIGN_PX / 256);
      drawClockFace(g, ctx);
    });
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  // V26-83: 512 px for the tower's larger faces, drawn in the 256 px units below
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(2, 2);
  drawClockFace(g, ctx);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = ctx.anisotropy;
  const m = new Mesh(
    new PlaneGeometry(size, size),
    new MeshBasicMaterial({ map: t, transparent: true }),
  );
  m.renderOrder = 1;
  return m;
}

function clockSquare(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  const { cx, cz, w, d } = centre(l);
  pad(b, tex('cobble2', 'paving'), cx, cz, w, d, 0, 0.6);
  // a compass rose of light stones round the flower ring
  pad(b, tex('stone', 'paving'), cx, cz, 5.6, 0.8, 0.0005);
  pad(b, tex('stone', 'paving'), cx, cz, 0.8, 5.6, 0.0005);
  for (const ring of discOf(l, 'ring')) {
    b.cyl('stone', ring.x, GROUND, ring.z, ring.r, 0.26, 28);
    b.disc('hedge', ring.x, GROUND + 0.27, ring.z, ring.r - 0.08, 28);
    const colors: PaletteKey[] = ['flower1', 'flower2', 'flower3', 'flower4'];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      b.sphere(
        colors[i % 4] ?? 'flower1',
        ring.x + Math.cos(a) * (ring.r - 0.22),
        GROUND + 0.33,
        ring.z + Math.sin(a) * (ring.r - 0.22),
        0.11,
        0.08,
        0.11,
        6,
      );
    }
  }
  for (const t of boxOf(l, 'tower')) {
    // V26-83: a grand Victorian clock tower (≈ 16 m, twice the old one) — stepped stone podium, a cream ground storey
    // with arched doors, a brick shaft with stone corner pilasters, bands and tall arched windows, a balustraded gallery
    // with four pinnacles, the clock stage with gold-framed faces, an open belfry with its bell, a slate spire with
    // corner pinnacles, a gold finial and a weather vane
    b.push(t.x, GROUND + 0.27, t.z);
    const sides = (draw: () => void) => {
      for (let k = 0; k < 4; k++) {
        b.push(0, 0, 0, (k * Math.PI) / 2);
        draw();
        b.pop();
      }
    };
    // podium (two steps) and the ground storey with an arched door on each side
    b.box('stone', 0, 0.2, 0, 2.3, 0.4, 2.3);
    b.box('kerb', 0, 0.5, 0, 2.05, 0.2, 2.05);
    b.box('wall5', 0, 0.6 + 0.8, 0, 1.85, 1.6, 1.85);
    sides(() => {
      b.box('door', 0, 0.6 + 0.48, 0.93, 0.5, 0.96, 0.03);
      b.cyl('door', 0, 1.56, 0.93, 0.25, 0.03, 12);
      b.box('stone', 0, 1.88, 0.94, 0.72, 0.1, 0.04);
      b.box('gold', 0, 1.6, 0.955, 0.12, 0.12, 0.02);
    });
    b.box('frame', 0, 2.25, 0, 2.05, 0.14, 2.05);
    // the brick shaft with corner pilasters, stone bands and tall arched windows
    const S = 1.6;
    const y0 = 2.32;
    const y1 = 8.1;
    b.box(tex('brick', 'brick'), 0, (y0 + y1) / 2, 0, S, y1 - y0, S);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        b.box('wall5', (sx * S) / 2, (y0 + y1) / 2, (sz * S) / 2, 0.26, y1 - y0, 0.26);
    for (const y of [4.3, 6.2]) b.box('frame', 0, y, 0, S + 0.1, 0.12, S + 0.1);
    sides(() => {
      for (const wy of [3.3, 5.2, 7.1]) {
        b.box('frame', 0, wy, S / 2 + 0.01, 0.42, 1.1, 0.03);
        b.box('glass', 0, wy - 0.05, S / 2 + 0.03, 0.28, 0.92, 0.02);
        b.box('stone', 0, wy - 0.6, S / 2 + 0.04, 0.5, 0.07, 0.08);
      }
    });
    // the gallery: a projecting slab, a balustrade, a pinnacle on each corner
    b.box('stone', 0, y1 + 0.08, 0, 2.3, 0.16, 2.3);
    sides(() => {
      b.box('frame', 0, y1 + 0.5, 1.1, 2.2, 0.07, 0.07);
      for (let i = -5; i <= 5; i++) b.box('frame', i * 0.2, y1 + 0.33, 1.1, 0.05, 0.3, 0.05);
    });
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        b.box('wall5', sx * 1.08, y1 + 0.5, sz * 1.08, 0.16, 0.7, 0.16);
        b.cone('goldDeep', sx * 1.08, y1 + 0.85, sz * 1.08, 0.12, 0.45, 4, Math.PI / 4);
      }
    // the clock stage: cream, white corner pilasters, a gold frame behind each face
    const c0 = y1 + 0.16;
    const C = 1.9;
    b.box('wall5', 0, c0 + 1.0, 0, C, 2.0, C);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) b.box('frame', (sx * C) / 2, c0 + 1.0, (sz * C) / 2, 0.2, 2.0, 0.2);
    sides(() => {
      b.box('goldDeep', 0, c0 + 1.0, C / 2 + 0.01, 1.62, 1.62, 0.04);
      b.box('navy', 0, c0 + 1.0, C / 2 + 0.03, 1.5, 1.5, 0.02);
    });
    b.box('frame', 0, c0 + 2.07, 0, C + 0.3, 0.14, C + 0.3);
    // the open belfry: four piers, arched beams, the bell
    const f0 = c0 + 2.14;
    const F = 1.5;
    b.box('stone', 0, f0 + 0.04, 0, F + 0.1, 0.08, F + 0.1);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        b.box(
          tex('brick', 'brick'),
          (sx * (F - 0.28)) / 2,
          f0 + 0.7,
          (sz * (F - 0.28)) / 2,
          0.28,
          1.4,
          0.28,
        );
    sides(() => {
      b.box('frame', 0, f0 + 1.28, F / 2 - 0.14, F, 0.24, 0.16);
      b.box('frame', 0, f0 + 0.42, F / 2 - 0.14, F - 0.56, 0.07, 0.08);
    });
    b.cyl('goldDeep', 0, f0 + 0.55, 0, 0.3, 0.42, 14, 0.55);
    b.sphere('goldDeep', 0, f0 + 0.98, 0, 0.17, 0.12, 0.17, 10);
    b.box('post', 0, f0 + 1.12, 0, 0.06, 0.22, 0.06);
    b.box('stone', 0, f0 + 1.46, 0, F + 0.2, 0.12, F + 0.2);
    // the slate spire, pinnacles on its corners, the finial and the weather vane
    const s0 = f0 + 1.52;
    b.cone(tex('roof4', 'roof'), 0, s0, 0, ((F + 0.1) / 2) * Math.SQRT2, 3.4, 4, Math.PI / 4);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        b.cone(tex('roof4', 'roof'), sx * 0.8, s0, sz * 0.8, 0.14, 0.8, 4, Math.PI / 4);
        b.sphere('gold', sx * 0.8, s0 + 0.86, sz * 0.8, 0.06, 0.06, 0.06, 6);
      }
    sides(() => b.box('gold', 0, s0 + 0.35, 0.62, 0.3, 0.06, 0.03));
    b.sphere('gold', 0, s0 + 3.45, 0, 0.13, 0.13, 0.13, 10);
    b.cyl('gold', 0, s0 + 3.45, 0, 0.025, 0.85, 6);
    b.box('gold', 0.06, s0 + 4.05, 0, 0.55, 0.05, 0.03);
    b.tri(
      'gold',
      new Vector3(0.36, s0 + 4.0, 0),
      new Vector3(0.36, s0 + 4.1, 0),
      new Vector3(0.48, s0 + 4.05, 0),
    );
    b.box('gold', 0, s0 + 3.85, 0, 0.36, 0.03, 0.03);
    b.box('gold', 0, s0 + 3.85, 0, 0.03, 0.03, 0.36);
    b.pop();
    // the four faces (drawn on canvas)
    const y = GROUND + 0.27 + c0 + 1.0;
    const half = C / 2 + 0.05;
    const faces: [number, number, number][] = [
      [0, half, 0],
      [half, 0, Math.PI / 2],
      [-half, 0, -Math.PI / 2],
      [0, -half, Math.PI],
    ];
    for (const [fx, fz, ry] of faces) {
      const m = clockFace(ctx, 1.42);
      if (!m) continue;
      m.position.set(t.x + fx, y, t.z + fz);
      m.rotation.y = ry;
      ctx.group.add(m);
    }
  }
}

function garden(b: Builder, l: CivicLayout): void {
  const { cx, cz, w, d } = centre(l);
  pad(b, tex('grass', 'grass'), cx, cz, w, d, 0, 0.4);
  pad(b, tex('paving', 'paving'), cx, cz, w, 0.9, 0.0005);
  pad(b, tex('paving', 'paving'), cx, cz, 0.9, d, 0.0005);
  for (const s of discOf(l, 'statue')) {
    pad(b, tex('cobble2', 'paving'), s.x, s.z, 2 * s.r + 0.6, 2 * s.r + 0.6, 0.001);
    fountain(b, s.x, s.z, s.r);
  }
}

function playground(b: Builder, l: CivicLayout): void {
  const { cx, cz, w, d } = centre(l);
  pad(b, 'court', cx, cz, w, d, 0, 0);
  // soft rubber patches under the equipment
  for (const e of l.boxes)
    pad(b, e.part === 'sandbox' ? 'court' : 'flower3', e.x, e.z, e.w + 0.5, e.d + 0.5, 0.0005, 0);
  for (const e of l.discs) pad(b, 'cyan', e.x, e.z, 2 * e.r + 0.4, 2 * e.r + 0.4, 0.0005, 0);
  fences(b, l, 0.55, 'flower2', 'frame', 0.35);
  for (const s of boxOf(l, 'swings')) {
    b.push(s.x, GROUND, s.z);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const x = (sx * s.w) / 2 - sx * 0.05;
        b.add(
          'flower3',
          unitCyl(8),
          postMatrix(x, 0, (sz * s.d) / 2 - sz * 0.08, x, 1.45, 0, 0.045),
        );
      }
    b.box('flower3', 0, 1.47, 0, s.w, 0.08, 0.08);
    for (const u of [-0.55, 0.55]) {
      for (const v of [-0.15, 0.15]) b.box('post', u + v, 0.95, 0, 0.015, 1.0, 0.015);
      b.box('flower2', u, 0.43, 0, 0.42, 0.05, 0.2);
    }
    b.pop();
  }
  for (const s of boxOf(l, 'slide')) {
    b.push(s.x, GROUND, s.z);
    const back = -s.d / 2 + 0.35;
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) b.cyl('cyan', sx * 0.3, 0, back + sz * 0.3, 0.04, 1.1, 8);
    b.box('cyan', 0, 1.1, back, 0.7, 0.08, 0.7);
    for (const sx of [-1, 1]) b.box('cyan', sx * 0.33, 1.32, back, 0.04, 0.4, 0.7);
    // the ladder at the back
    for (let i = 0; i < 4; i++) b.box('frame', 0, 0.25 + i * 0.25, back - 0.36, 0.5, 0.03, 0.03);
    // the chute from the platform down to the ground
    const zf = s.d / 2 - 0.05;
    const run = zf - (back + 0.35);
    const ang = Math.atan2(1.0, run);
    tilted(b, 'flower2', 0, 0.6, (back + 0.35 + zf) / 2, 0.5, 0.05, Math.hypot(run, 1.0), ang);
    for (const sx of [-1, 1])
      tilted(
        b,
        'flower3',
        sx * 0.26,
        0.68,
        (back + 0.35 + zf) / 2,
        0.04,
        0.14,
        Math.hypot(run, 1.0),
        ang,
      );
    b.pop();
  }
  for (const s of boxOf(l, 'seesaw')) {
    b.push(s.x, GROUND, s.z);
    b.box('post', 0, 0.15, 0, 0.16, 0.3, 0.16);
    b.box('flower1', 0, 0.32, 0, s.w, 0.06, 0.2);
    for (const sx of [-1, 1]) b.box('flower2', sx * (s.w / 2 - 0.2), 0.45, 0, 0.04, 0.22, 0.18);
    b.pop();
  }
  for (const s of boxOf(l, 'sandbox')) {
    b.push(s.x, GROUND, s.z);
    b.box('wood', 0, 0.08, s.d / 2 - 0.05, s.w, 0.16, 0.1);
    b.box('wood', 0, 0.08, -s.d / 2 + 0.05, s.w, 0.16, 0.1);
    b.box('wood', s.w / 2 - 0.05, 0.08, 0, 0.1, 0.16, s.d);
    b.box('wood', -s.w / 2 + 0.05, 0.08, 0, 0.1, 0.16, s.d);
    b.box('court', 0, 0.06, 0, s.w - 0.1, 0.1, s.d - 0.1);
    b.cyl('flower1', 0.35, 0.1, 0.1, 0.09, 0.14, 10, 0.8);
    b.sphere('court', -0.3, 0.13, -0.1, 0.22, 0.1, 0.18, 8);
    b.pop();
  }
  for (const s of discOf(l, 'dome')) {
    b.sphere('cyan', s.x, GROUND, s.z, s.r, s.r * 0.85, s.r, 16);
    for (const k of [0.3, 0.6])
      b.cyl(
        'flower2',
        s.x,
        GROUND + s.r * 0.85 * k,
        s.z,
        s.r * Math.sqrt(1 - k * k) + 0.015,
        0.05,
        20,
      );
    b.sphere('flower2', s.x, GROUND + s.r * 0.85, s.z, 0.12, 0.08, 0.12, 8);
  }
}

/** A post from (ax, ay, az) to (bx, by, bz) of the frame (a leaning leg of the swings), radius r. */
export function postMatrix(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  r: number,
): Matrix4 {
  const from = new Vector3(ax, ay, az);
  const to = new Vector3(bx, by, bz);
  const dir = to.clone().sub(from);
  const len = dir.length();
  const mid = from.clone().add(to).multiplyScalar(0.5);
  const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
  return new Matrix4().compose(mid, q, new Vector3(r, len, r));
}

function court(b: Builder, l: CivicLayout): void {
  const { cx, cz, w, d } = centre(l);
  pad(b, 'roof4', cx, cz, w, d, 0, 0);
  const cw = 3.9;
  const cd = 5.7;
  pad(b, 'primary', cx, cz, cw, cd, 0.0005, 0);
  for (const s of [-1, 1]) pad(b, 'flower3', cx, cz + s * (cd / 2 - 0.65), 1.3, 1.3, 0.001, 0);
  const line = (x: number, z: number, lw: number, ld: number) =>
    pad(b, 'frame', x, z, lw, ld, 0.0015, 0);
  line(cx, cz - cd / 2, cw, 0.05);
  line(cx, cz + cd / 2, cw, 0.05);
  line(cx - cw / 2, cz, 0.05, cd);
  line(cx + cw / 2, cz, 0.05, cd);
  line(cx, cz, cw, 0.05);
  b.disc('frame', cx, GROUND + 0.0012, cz, 0.6, 32);
  b.disc('primary', cx, GROUND + 0.0016, cz, 0.55, 32);
  fences(b, l, 1.5, 'post', 'post', 0.7);
  for (const hp of discOf(l, 'hoop')) {
    const s = hp.z < cz ? 1 : -1; // the board faces the court's middle
    b.cyl('post', hp.x, GROUND, hp.z, 0.06, 1.95, 8);
    b.box('post', hp.x, GROUND + 1.85, hp.z + s * 0.2, 0.06, 0.06, 0.4);
    b.box('frame', hp.x, GROUND + 1.85, hp.z + s * 0.42, 0.8, 0.5, 0.04);
    b.box('flower3', hp.x, GROUND + 1.8, hp.z + s * 0.445, 0.32, 0.22, 0.01);
    b.cyl('flower3', hp.x, GROUND + 1.68, hp.z + s * 0.62, 0.16, 0.025, 16);
    b.cyl('frame', hp.x, GROUND + 1.42, hp.z + s * 0.62, 0.13, 0.26, 10, 1.25);
  }
}

function busDepot(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  const { cx, cz, w, d } = centre(l);
  pad(b, 'roof5', cx, cz, w, d, 0, 0);
  for (const bus of boxOf(l, 'bus')) {
    for (const s of [-1, 1])
      pad(b, 'frame', bus.x + s * (bus.w / 2 + 0.22), bus.z, 0.05, bus.d + 0.5, 0.0008, 0);
    pad(b, 'glow', bus.x, bus.z + bus.d / 2 + 0.4, bus.w + 0.4, 0.06, 0.0008, 0);
  }
  for (const c of boxOf(l, 'canopy')) {
    b.push(c.x, GROUND, c.z);
    for (const u of [-2.4, -0.8, 0.8, 2.4]) b.cyl('post', u, 0, c.d / 2 - 0.1, 0.05, 1.7, 8);
    tilted(b, 'primary', 0, 1.75, 0, c.w + 0.3, 0.08, c.d + 0.5, -0.12);
    b.box('glass', 0, 0.85, -c.d / 2 + 0.06, c.w - 0.2, 1.2, 0.04);
    b.box('wood', 0, 0.42, -c.d / 2 + 0.3, c.w - 0.8, 0.07, 0.32);
    for (const u of [-1.8, 0, 1.8]) b.box('post', u, 0.2, -c.d / 2 + 0.3, 0.06, 0.4, 0.28);
    b.box('primary', 0, 1.98, c.d / 2 + 0.2, 2.4, 0.38, 0.06);
    b.pop();
    sign(
      ctx,
      'BẾN XE BUÝT',
      c.x,
      GROUND + 1.98,
      c.z + c.d / 2 + 0.24,
      2.3,
      0.34,
      'white',
      'primary',
    );
  }
  const colors: PaletteKey[] = ['leaf', 'flower2', 'leaf'];
  boxOf(l, 'bus').forEach((bus, i) => {
    const body = colors[i % colors.length] ?? 'leaf';
    b.push(bus.x, GROUND, bus.z);
    b.box(body, 0, 0.62, 0, bus.w, 1.0, bus.d);
    b.box('frame', 0, 0.42, 0, bus.w + 0.01, 0.12, bus.d + 0.01);
    b.box('glass', 0, 0.82, 0, bus.w + 0.012, 0.36, bus.d - 0.5);
    b.box('glass', 0, 0.8, bus.d / 2 + 0.005, bus.w - 0.16, 0.48, 0.01);
    b.box('flat:lamp', 0, 1.0 + 0.04, bus.d / 2 + 0.008, bus.w - 0.3, 0.1, 0.01);
    b.box(body, 0, 1.15, 0, bus.w - 0.06, 0.06, bus.d - 0.08);
    b.box('frame', 0, 1.2, -0.3, 0.6, 0.08, 0.9);
    wheels(b, 0, 0, bus.d / 2 - 0.55, bus.w / 2 - 0.03, 0.17, 'z');
    b.pop();
  });
  for (const k of boxOf(l, 'kiosk')) {
    b.push(k.x, GROUND, k.z);
    b.box('wall2', 0, 0.6, 0, k.w, 1.2, k.d);
    b.box('glass', 0, 0.8, k.d / 2 + 0.005, k.w - 0.2, 0.4, 0.01);
    b.box('awning', 0, 1.27, 0, k.w + 0.16, 0.12, k.d + 0.16);
    b.pop();
  }
}

function parking(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  const { cx, cz, w, d } = centre(l);
  pad(b, 'roof5', cx, cz, w, d, 0, 0);
  // stall lines on both sides of the aisle, an arrow of the aisle
  for (const z of [l.r.z0 + 1.0, l.r.z1 - 1.0])
    for (const dx of [-2.95, -1.475, 0, 1.475, 2.95])
      pad(b, 'frame', cx + dx, z, 0.05, 1.7, 0.0008, 0);
  pad(b, 'frame', cx, cz, 1.2, 0.08, 0.0008, 0);
  const colors: PaletteKey[] = [
    'awning',
    'primary',
    'frame',
    'flower2',
    'leaf',
    'wall4',
    'post',
    'cyan',
  ];
  const rng = seeded(6907);
  for (const c of boxOf(l, 'car'))
    car(b, c.x, c.z, c.w, c.d, colors[Math.floor(rng() * colors.length)] ?? 'frame');
  for (const k of boxOf(l, 'booth')) {
    b.push(k.x, GROUND, k.z);
    b.box('wall5', 0, 0.55, 0, k.w, 1.1, k.d);
    b.box('glass', k.w / 2 + 0.005, 0.75, 0, 0.01, 0.4, k.d - 0.15);
    b.box('brand', 0, 1.16, 0, k.w + 0.14, 0.12, k.d + 0.14);
    // the barrier arm across the entrance, raised (red and white)
    b.box('post', k.w / 2 + 0.05, 0.4, k.d / 2 + 0.25, 0.1, 0.8, 0.1);
    b.pop();
    sign(
      ctx,
      'P',
      k.x - 0.06,
      GROUND + 1.6,
      k.z + 0.05,
      0.42,
      0.42,
      'white',
      'primary',
      -Math.PI / 2,
    );
    b.cyl('post', k.x, GROUND + 1.22, k.z, 0.03, 0.2, 6);
  }
}

function library(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  const { cx, cz, w, d } = centre(l);
  pad(b, tex('grass', 'grass'), cx, cz, w, d, 0, 0.4);
  const rng = seeded(6911);
  for (const lb of boxOf(l, 'library')) {
    pad(b, tex('cobble2', 'paving'), lb.x, lb.z + lb.d / 2 + 0.15, 2.4, 0.3, 0.0005);
    const bodyD = lb.d - 0.45;
    const bz = -lb.d / 2 + bodyD / 2;
    const front = bz + bodyD / 2;
    const h = 2.7;
    b.push(lb.x, GROUND, lb.z);
    b.box('stone', 0, 0.12, bz, lb.w + 0.08, 0.24, bodyD + 0.08);
    b.box('wall1', 0, 0.24 + (h - 0.24) / 2, bz, lb.w, h - 0.24, bodyD);
    for (const sx of [-1, 1]) b.box('frame', (sx * lb.w) / 2, h / 2, front, 0.16, h, 0.12);
    // tall arched-looking windows on the wings of the facade
    for (const u of [-2.0, -1.45, 1.45, 2.0]) {
      b.box('frame', u, 1.4, front + 0.01, 0.42, 1.7, 0.04);
      b.box('glass', u, 1.4, front + 0.03, 0.32, 1.6, 0.03);
      b.sphere('glass', u, 2.2, front + 0.03, 0.16, 0.14, 0.02, 10);
    }
    sideWindows(b, [-1.0, 0.0], [1.35], lb.w / 2, rng);
    b.push(0, 0, bz);
    gableX(b, tex('roof3', 'roof'), 'wall1', lb.w, bodyD, h, 0.9, 0.12);
    b.pop();
    // the portico: steps, four columns, the entablature with the sign, a pediment
    for (let i = 0; i < 3; i++)
      b.box(
        'stone',
        0,
        0.05 + i * 0.08,
        front + 0.38 - i * 0.12,
        2.4 - i * 0.12,
        0.1,
        0.4 - i * 0.04,
      );
    for (const u of [-0.9, -0.3, 0.3, 0.9]) b.cyl('frame', u, 0.24, front + 0.3, 0.1, 2.0, 12);
    b.box('frame', 0, 2.38, front + 0.18, 2.3, 0.28, 0.5);
    b.box('door', 0, 0.95, front + 0.015, 0.7, 1.4, 0.03);
    pediment(b, 1.2, 2.52, front + 0.43, 0.55, 0.5, tex('roof3', 'roof'));
    b.cyl('gold', 0, 2.68, front + 0.44, 0.13, 0.02, 16);
    b.pop();
    sign(ctx, 'THƯ VIỆN', lb.x, GROUND + 2.38, lb.z + front + 0.44, 2.0, 0.24, 'navy', 'gold');
  }
}

function school(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  const { cx, cz, w, d } = centre(l);
  pad(b, 'court', cx, cz, w, d, 0, 0);
  // the white lines of the schoolyard (the morning assembly)
  pad(b, 'frame', cx, cz + 0.9, 2.4, 0.04, 0.0008, 0);
  fences(b, l, 0.8, 'brand', 'frame', 0.45);
  for (const g of [-0.85, 0.85]) b.cyl('wall3', cx + g, GROUND, l.r.z1 - 0.15, 0.12, 1.1, 8);
  const rng = seeded(6913);
  for (const s of boxOf(l, 'school')) {
    const h = 3.0;
    b.push(s.x, GROUND, s.z);
    b.box('stone', 0, 0.09, 0, s.w + 0.08, 0.18, s.d + 0.08);
    b.box('wall3', 0, h / 2, 0, s.w, h, s.d);
    // the corridor of each storey along the front: slab, railing, columns
    for (const y of [1.5]) {
      b.box('frame', 0, y, s.d / 2 + 0.25, s.w, 0.08, 0.5);
      b.box('frame', 0, y + 0.42, s.d / 2 + 0.48, s.w, 0.05, 0.04);
      for (let u = -s.w / 2 + 0.05; u <= s.w / 2; u += 0.32)
        b.box('frame', u, y + 0.22, s.d / 2 + 0.48, 0.03, 0.4, 0.03);
    }
    for (const u of [-s.w / 2 + 0.06, -s.w / 6, s.w / 6, s.w / 2 - 0.06])
      b.box('frame', u, h / 2, s.d / 2 + 0.47, 0.1, h, 0.1);
    frontWindows(b, [-2.4, -1.6, -0.8, 0.8, 1.6, 2.4], [0.8, 2.25], s.d / 2, rng);
    b.box('door', 0, 0.65, s.d / 2 + 0.015, 0.7, 1.1, 0.03);
    gableX(b, tex('roof1', 'roof'), 'wall3', s.w, s.d + 0.5, h, 0.85, 0.18);
    b.pop();
    sign(ctx, 'TRƯỜNG HỌC', s.x, GROUND + 3.12, s.z + s.d / 2 + 0.56, 2.4, 0.3, 'white', 'primary');
  }
  for (const f of discOf(l, 'flag')) {
    b.push(f.x, GROUND, f.z);
    b.cyl('stone', 0, 0, 0, 0.35, 0.12, 12);
    flagpole(b, 0, 0, 3.3);
    b.pop();
  }
}

function fireStation(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  const { cx, cz, w, d } = centre(l);
  pad(b, tex('stone', 'paving'), cx, cz, w, d, 0, 0.5);
  for (const f of boxOf(l, 'fire')) {
    const h = 2.7;
    b.push(f.x, GROUND, f.z);
    b.box(tex('brick', 'brick'), 0, h / 2, 0, f.w, h, f.d);
    b.box('frame', 0, 1.95, f.d / 2 + 0.03, f.w + 0.04, 0.1, 0.06);
    for (const u of [-1.2, 0.4]) {
      b.box('frame', u, 0.88, f.d / 2 + 0.02, 1.36, 1.78, 0.04);
      b.box('awning', u, 0.85, f.d / 2 + 0.04, 1.2, 1.66, 0.03);
      for (let k = 0; k < 6; k++)
        b.box('roof2', u, 0.2 + k * 0.28, f.d / 2 + 0.06, 1.2, 0.02, 0.01);
    }
    b.box('door', 1.75, 0.65, f.d / 2 + 0.02, 0.6, 1.1, 0.03);
    for (const u of [-1.2, 0.4, 1.75]) windowAt(b, 'front', u, 2.35, f.d / 2, rng0, null, false);
    flatRoof(b, f.w, f.d, h);
    b.pop();
    sign(
      ctx,
      'CỨU HỎA 114',
      f.x - 0.4,
      GROUND + 1.95,
      f.z + f.d / 2 + 0.07,
      2.4,
      0.26,
      'white',
      'awning',
    );
  }
  for (const t of boxOf(l, 'tower')) {
    b.push(t.x, GROUND, t.z);
    b.box(tex('brick', 'brick'), 0, 2.2, 0, t.w, 4.4, t.d);
    for (const y of [3.0, 3.7]) b.box('glass', 0, y, t.d / 2 + 0.01, 0.25, 0.4, 0.02);
    b.box('roof5', 0, 4.5, 0, t.w + 0.2, 0.2, t.d + 0.2);
    b.box('awning', 0, 4.7, 0, 0.3, 0.2, 0.3);
    b.pop();
  }
  for (const e of boxOf(l, 'engine')) {
    pad(b, 'glow', e.x, e.z - e.d / 2 - 0.2, e.w + 0.3, 0.06, 0.0008, 0);
    b.push(e.x, GROUND, e.z);
    b.box('awning', 0, 0.55, -0.2, e.w, 0.75, e.d - 0.4);
    b.box('awning', 0, 0.66, e.d / 2 - 0.3, e.w, 0.95, 0.6);
    b.box('glass', 0, 0.85, e.d / 2 + 0.005, e.w - 0.16, 0.36, 0.01);
    b.box('frame', 0, 0.42, 0, e.w + 0.01, 0.08, e.d + 0.01);
    for (const sx of [-1, 1]) b.box('frame', sx * 0.3, 0.98, -0.25, 0.05, 0.05, e.d - 0.6);
    for (let k = 0; k < 6; k++) b.box('frame', 0, 0.98, -0.9 + k * 0.3, 0.6, 0.04, 0.04);
    b.box('primary', 0, 1.16, e.d / 2 - 0.3, 0.5, 0.08, 0.14);
    wheels(b, 0, 0, e.d / 2 - 0.45, e.w / 2 - 0.02, 0.16, 'z');
    b.pop();
  }
}
const rng0 = seeded(6919);

function policeStation(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  const { cx, cz, w, d } = centre(l);
  pad(b, tex('paving', 'paving'), cx, cz, w, d, 0, 0.55);
  const rng = seeded(6917);
  for (const p of boxOf(l, 'police')) {
    const h = 2.7;
    b.push(p.x, GROUND, p.z);
    b.box('stone', 0, 0.09, 0, p.w + 0.08, 0.18, p.d + 0.08);
    b.box('wall3', 0, h / 2, 0, p.w, h, p.d);
    b.box('brand', 0, 2.55, p.d / 2 + 0.02, p.w + 0.02, 0.1, 0.04);
    frontWindows(b, [-2.0, -1.3, 1.3, 2.0], [0.85, 1.95], p.d / 2, rng);
    sideWindows(b, [-0.8, 0.6], [0.85, 1.95], p.w / 2, rng);
    // the entrance bay: steps, two columns, a canopy, the red sign with gold letters above
    b.box('wall3', 0, (h + 0.5) / 2, p.d / 2 + 0.15, 1.9, h + 0.5, 0.3);
    for (const u of [-0.75, 0.75]) b.cyl('frame', u, 0.18, p.d / 2 + 0.55, 0.08, 1.9, 10);
    b.box('frame', 0, 2.1, p.d / 2 + 0.45, 1.9, 0.12, 0.7);
    for (let i = 0; i < 2; i++)
      b.box('stone', 0, 0.05 + i * 0.08, p.d / 2 + 0.75 - i * 0.14, 1.6 - i * 0.1, 0.1, 0.4);
    b.box('door', 0, 0.75, p.d / 2 + 0.31, 0.7, 1.2, 0.03);
    flatRoof(b, p.w, p.d, h, 'roof1');
    b.pop();
    sign(ctx, 'CÔNG AN', p.x, GROUND + 2.6, p.z + p.d / 2 + 0.32, 1.7, 0.32, 'gold', 'brand');
  }
  for (const c of boxOf(l, 'car')) {
    car(b, c.x, c.z, c.w, c.d, 'frame');
    b.box('primary', c.x, GROUND + 0.3, c.z, c.w + 0.012, 0.07, c.d * 0.9);
    b.box('primary', c.x - 0.12, GROUND + 0.68, c.z - 0.08, 0.2, 0.06, 0.12);
    b.box('brand', c.x + 0.12, GROUND + 0.68, c.z - 0.08, 0.2, 0.06, 0.12);
  }
  for (const f of discOf(l, 'flag')) {
    b.push(f.x, GROUND, f.z);
    flagpole(b, 0, 0, 3.1);
    b.pop();
  }
}

/** An ambulance whose length runs along z, nose to +z (white, red stripe and crosses, blue light bar). */
function ambulance(b: Builder, x: number, z: number, w: number, d: number): void {
  b.push(x, GROUND, z);
  b.box('wall5', 0, 0.48, -0.12, w, 0.68, d * 0.74);
  b.box('wall5', 0, 0.34, d * 0.32, w * 0.96, 0.4, d * 0.34);
  b.box('glass', 0, 0.5, d * 0.4, w * 0.86, 0.18, 0.2);
  b.box('brand', 0, 0.36, -0.12, w + 0.012, 0.09, d * 0.74);
  for (const s of [-1, 1]) {
    b.box('brand', (s * (w + 0.014)) / 2, 0.62, -0.2, 0.01, 0.26, 0.08);
    b.box('brand', (s * (w + 0.014)) / 2, 0.62, -0.2, 0.01, 0.08, 0.26);
  }
  b.box('brand', 0, 0.62, -0.12 - d * 0.37 - 0.006, 0.08, 0.26, 0.01);
  b.box('brand', 0, 0.62, -0.12 - d * 0.37 - 0.006, 0.26, 0.08, 0.01);
  b.box('flat:cyan', 0, 0.85, 0.08, w * 0.6, 0.06, 0.12);
  b.box('flat:lamp', w * 0.3, 0.32, d / 2 + 0.005, 0.12, 0.06, 0.01);
  b.box('flat:lamp', -w * 0.3, 0.32, d / 2 + 0.005, 0.12, 0.06, 0.01);
  wheels(b, 0, 0, d * 0.3, w / 2 - 0.02, 0.13, 'z');
  b.pop();
}

function hospitalCourt(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  const { x0, x1, z1 } = l.r;
  const cx = (x0 + x1) / 2;
  const front = discOf(l, 'emblem')[0];
  const ez = front?.z ?? z1 - 3;
  // the drive: a drop-off lane before the entrance and two lanes round the garden down to the street, white edge lines
  const top = ez - 3.0;
  const asphalt = 'roof5';
  pad(b, asphalt, cx, top + 0.1, 9.4, 1.8, 0.0006, 0);
  for (const s of [-1, 1]) {
    pad(b, asphalt, cx + s * 3.1, (top + z1) / 2 + 0.2, 1.6, z1 - top + 0.4, 0.0006, 0);
    pad(b, 'crossing', cx + s * 2.32, (top + z1) / 2 + 0.6, 0.05, z1 - top - 1.2, 0.001, 0);
  }
  for (let x = cx - 4.2; x <= cx + 4.2; x += 0.9)
    pad(b, 'crossing', x, top + 0.1, 0.4, 0.05, 0.001, 0);
  // the round garden with the emblem: a lawn in a kerb ring, a white column with the red cross on top
  for (const e of discOf(l, 'emblem')) {
    b.disc('kerb', e.x, GROUND + 0.004, e.z, 1.75, 40);
    b.disc(tex('grass', 'grass'), e.x, GROUND + 0.012, e.z, 1.62, 40, 0.4);
    b.cyl('stone', e.x, GROUND, e.z, e.r, 0.3, 16);
    b.box('frame', e.x, GROUND + 0.85, e.z, 0.36, 1.1, 0.36);
    b.box('brand', e.x, GROUND + 1.75, e.z, 0.7, 0.22, 0.12);
    b.box('brand', e.x, GROUND + 1.75, e.z, 0.22, 0.7, 0.12);
    b.box('brand', e.x, GROUND + 1.75, e.z, 0.12, 0.22, 0.7);
  }
  // the car park: dark stalls with white lines, cars
  const cars = boxOf(l, 'car');
  if (cars.length) {
    const cxs = cars.map((c) => c.x);
    const czs = cars.map((c) => c.z);
    const px0 = Math.min(...cxs) - 0.6;
    const px1 = Math.max(...cxs) + 0.6;
    const pz0 = Math.min(...czs) - 1.1;
    const pz1 = Math.max(...czs) + 1.1;
    pad(b, asphalt, (px0 + px1) / 2, (pz0 + pz1) / 2, px1 - px0, pz1 - pz0, 0.0006, 0);
    for (const c of cars)
      for (const s of [-1, 1]) pad(b, 'crossing', c.x + s * 0.47, c.z, 0.04, 1.6, 0.001, 0);
  }
  const bodies: PaletteKey[] = ['roof4', 'wall5', 'awning', 'post', 'cyan', 'wall3'];
  cars.forEach((c, i) => car(b, c.x, c.z, c.w, c.d, bodies[i % bodies.length] ?? 'roof4'));
  for (const a of boxOf(l, 'ambulance')) ambulance(b, a.x, a.z, a.w, a.d);
  // the name stone by the street
  for (const m of boxOf(l, 'monolith')) {
    b.box('stone', m.x, GROUND + 0.45, m.z, m.w, 0.9, m.d);
    b.box('kerb', m.x, GROUND + 0.04, m.z, m.w + 0.14, 0.08, m.d + 0.14);
    b.box('flat:brand', m.x - m.w / 2 + 0.3, GROUND + 0.55, m.z + m.d / 2 + 0.006, 0.08, 0.3, 0.01);
    b.box('flat:brand', m.x - m.w / 2 + 0.3, GROUND + 0.55, m.z + m.d / 2 + 0.006, 0.3, 0.08, 0.01);
    sign(
      ctx,
      'BỆNH VIỆN ĐA KHOA',
      m.x + 0.2,
      GROUND + 0.55,
      m.z + m.d / 2 + 0.012,
      1.9,
      0.26,
      'primary',
      'stone',
    );
  }
  // lawns under the trees beside the building
  pad(b, tex('grass', 'grass'), x0 + 0.6, (l.r.z0 + top) / 2, 1.1, top - l.r.z0 - 1.2, 0, 0.4);
  pad(b, tex('grass', 'grass'), x1 - 0.6, (l.r.z0 + top) / 2, 1.1, top - l.r.z0 - 1.2, 0, 0.4);
}

function busStop(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  for (const s of boxOf(l, 'shelter')) {
    b.push(s.x, GROUND, s.z);
    for (const u of [-s.w / 2 + 0.06, s.w / 2 - 0.06])
      for (const v of [-s.d / 2 + 0.06, s.d / 2 - 0.06]) b.cyl('post', u, 0, v, 0.035, 1.5, 8);
    b.box('primary', 0, 1.54, 0.05, s.w + 0.2, 0.08, s.d + 0.2);
    b.box('glass', 0, 0.85, -s.d / 2 + 0.04, s.w - 0.12, 1.15, 0.03);
    for (const u of [-1, 1])
      b.box('glass', (u * s.w) / 2 - u * 0.05, 0.85, 0, 0.03, 1.15, s.d - 0.2);
    b.box('wood', 0, 0.42, -s.d / 2 + 0.25, s.w - 0.5, 0.06, 0.3);
    b.box('flat:lamp', -s.w / 2 + 0.35, 0.95, -s.d / 2 + 0.07, 0.5, 0.8, 0.02);
    b.pop();
    sign(
      ctx,
      'NHÀ CHỜ XE BUÝT',
      s.x + 0.15,
      GROUND + 1.54,
      s.z + s.d / 2 + 0.16,
      1.6,
      0.07,
      'white',
      'primary',
    );
  }
  for (const p of discOf(l, 'stopsign')) {
    b.cyl('post', p.x, GROUND, p.z, 0.035, 1.75, 8);
    b.box('primary', p.x, GROUND + 1.6, p.z, 0.36, 0.36, 0.03);
    sign(ctx, 'BUS', p.x, GROUND + 1.6, p.z + 0.02, 0.3, 0.18, 'white', 'primary');
  }
}

/**
 * Draws every civic place of `CIVIC_LAYOUTS` into the context's group (the community house's building is an item of its
 * own, `buildCommunity`). Returns the meshes the scene treats like the town (taps on them find the ground) and the sign
 * materials to dispose.
 */
/** The civic places, one layout per step (V26-99 P1-2: the scene gives the main thread back between them). */
export function buildCivicSteps(ctx: CivicContext): Generator<void, { meshes: Mesh[] }> {
  return eachLayoutSteps(ctx, (b, l, c) => {
    switch (l.kind) {
      case 'community':
        community(b, l);
        break;
      case 'clock':
        clockSquare(b, l, c);
        break;
      case 'garden':
        garden(b, l);
        break;
      case 'playground':
        playground(b, l);
        break;
      case 'court':
        court(b, l);
        break;
      case 'busdepot':
        busDepot(b, l, c);
        break;
      case 'parking':
        parking(b, l, c);
        break;
      case 'library':
        library(b, l, c);
        break;
      case 'school':
        school(b, l, c);
        break;
      case 'fire':
        fireStation(b, l, c);
        break;
      case 'police':
        policeStation(b, l, c);
        break;
      case 'busstop':
        busStop(b, l, c);
        break;
      case 'hospital':
        hospitalCourt(b, l, c);
        break;
      default:
        // the farm: buildFarm (city-farm.ts); the topic forecourts: buildTopicCourtsSteps (city-landmarks.ts)
        break;
    }
  });
}

/**
 * V26-76: draws every civic layout with `draw` — a layout turned to face the town's centre is drawn from its south-facing
 * `local` copy inside a group turned about the block's centre, so its pads, vehicles and signs turn with it. Returns the
 * meshes the scene treats like the town (taps on them find the ground). One layout per step (V26-99 P1-2).
 */
export function* eachLayoutSteps(
  ctx: CivicContext,
  draw: (b: Builder, l: CivicLayout, ctx: CivicContext) => void,
): Generator<void, { meshes: Mesh[] }> {
  const b = new Builder();
  const meshes: Mesh[] = [];
  for (const l of CIVIC_LAYOUTS) {
    yield;
    if (!l.turn || !l.local) {
      draw(b, l, ctx);
      continue;
    }
    const outer = new Group();
    outer.position.set(l.turn.cx, 0, l.turn.cz);
    outer.rotation.y = l.turn.ry;
    const inner = new Group();
    inner.position.set(-l.turn.cx, 0, -l.turn.cz);
    outer.add(inner);
    ctx.group.add(outer);
    const tb = new Builder();
    draw(tb, l.local, { ...ctx, group: inner });
    for (const m of tb.meshes(ctx.material)) {
      inner.add(m);
      meshes.push(m);
    }
  }
  yield;
  for (const m of b.meshes(ctx.material)) {
    ctx.group.add(m);
    meshes.push(m);
  }
  return { meshes };
}

/** Sign / clock materials of the civic group (their canvas textures go with them). */
export function disposeCivic(group: Group): void {
  group.traverse((o) => {
    if (
      o instanceof Mesh &&
      o.material instanceof MeshBasicMaterial &&
      o.material.map instanceof CanvasTexture
    ) {
      o.material.map?.dispose();
      o.material.dispose();
    }
  });
}
