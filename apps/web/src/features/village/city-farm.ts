/**
 * V26-70 (owner 2026-12-01) — the dairy farm "Trang trại bò sữa" alone in the east outskirts: the red barn with its
 * gambrel roof (the item #19, `buildBarn`) and, around it (`buildFarm`), the ranch gate on "Đường vào trang trại", the
 * farmhouse and three small wooden cabins, the open cow shed with cows at the feeding rail, the hay barn and stacks of
 * square bales, two silos, round hay bales on the stubble field with a tractor pulling a hay trailer, a tractor parked
 * on the yard, milk cans by the barn and — south of the lane (owner 2026-12-01) — wet rice paddies between earthen bunds
 * (young and ripening rice, egrets, two farmers in conical hats, a scarecrow) with one large windmill on a mound in their
 * corner. Where every solid part stands comes from `@sat/shared` (`CIVIC_LAYOUTS` kind 'farm', `ITEM_PLANS.farm`,
 * `FARM_PADDIES`, `FARM_MILL`) — the plan the walk keeps clear of. Procedural; only the windmill's sails turn (an
 * `Animated` part, still under reduced motion); the outskirts ground is at y = 0; front = +z. Lazy chunk with
 * `city-scene.ts`.
 */
import { Group, type Mesh, Quaternion, Vector3, Matrix4 } from 'three';
import { CIVIC_LAYOUTS, type CivicLayout, FARM_BUNDS, FARM_GATE, seeded } from '@sat/shared';
import { Builder, type ItemArt, type PaletteKey, tex, unitBox, windowAt } from './city-art';
import { type CivicContext, beamXY, boxOf, discOf, fences, pad, sign } from './city-civic';
import { cylX, cylZ } from './city-places';

/** The outskirts ground (grass flush with y = 0). */
const G = 0;

/** A box turned about z (a wind pump's blade) in the current frame. */
function boxZ(
  b: Builder,
  key: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  az: number,
): void {
  b.add(
    key,
    unitBox(),
    new Matrix4().compose(
      new Vector3(x, y, z),
      new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), az),
      new Vector3(w, h, d),
    ),
  );
}

/** Horizontal log lines on a log wall facing +z (front) or ±x (sides) of a w × d box from y0 to y1. */
function logs(b: Builder, w: number, d: number, y0: number, y1: number, key: PaletteKey): void {
  for (let y = y0 + 0.12; y < y1; y += 0.22) {
    b.box(key, 0, y, d / 2 + 0.012, w + 0.04, 0.035, 0.03);
    b.box(key, w / 2 + 0.012, y, 0, 0.03, 0.035, d + 0.04);
    b.box(key, -w / 2 - 0.012, y, 0, 0.03, 0.035, d + 0.04);
  }
  // crossed log ends at the corners
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      for (let y = y0 + 0.12; y < y1; y += 0.22)
        b.box(key, (sx * w) / 2, y, (sz * d) / 2, 0.14, 0.08, 0.14);
}

/** A gable roof with its ridge along x over a w × d box whose walls end at y (in the current frame). */
export function gable(
  b: Builder,
  roof: string,
  wall: string,
  w: number,
  d: number,
  y: number,
  rise: number,
  o = 0.2,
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
    roof,
    new Vector3(x0, y - 0.04, zf),
    new Vector3(x1, y - 0.04, zf),
    new Vector3(x1, y + rise, 0),
    new Vector3(x0, y + rise, 0),
    uv,
  );
  b.quad(
    roof,
    new Vector3(x1, y - 0.04, -zf),
    new Vector3(x0, y - 0.04, -zf),
    new Vector3(x0, y + rise, 0),
    new Vector3(x1, y + rise, 0),
    uv,
  );
  const t = rise * (d / 2 / zf);
  b.tri(
    wall,
    new Vector3(w / 2, y, d / 2),
    new Vector3(w / 2, y, -d / 2),
    new Vector3(w / 2, y + t, 0),
  );
  b.tri(
    wall,
    new Vector3(-w / 2, y, -d / 2),
    new Vector3(-w / 2, y, d / 2),
    new Vector3(-w / 2, y + t, 0),
  );
  b.box('timber', 0, y + rise + 0.03, 0, w + 2 * o, 0.07, 0.1);
}

/* ---------- the barn (#19): an item of its own ---------- */

/**
 * The red barn in the item's frame (footprint `w` × `d` centred, front = +z): a stone foundation, red board walls with
 * white corner trim, a gambrel roof (ridge along z, so its gable faces the yard) of grey tiles with white edges, the big
 * double doors with white X braces, the hay loft door with its hoist beam, a barn quilt in the gable, side windows, a
 * cupola with a weather vane.
 */
export function buildBarn(b: Builder, w: number, d: number, ctx: CivicContext): ItemArt {
  const rng = seeded(7010);
  const wall = 'roof2';
  const H = 3.0;
  const bd = d - 0.3;
  const front = d / 2 - 0.15;
  const bz = front - bd / 2;
  const y0 = -0.075; // the item group stands on 0.075; the outskirts ground is at 0
  b.box('stone', 0, y0 + 0.14, bz, w + 0.1, 0.28, bd + 0.1);
  b.box(wall, 0, y0 + 0.28 + (H - 0.28) / 2, bz, w, H - 0.28, bd);
  // vertical boards
  for (let x = -w / 2 + 0.3; x < w / 2; x += 0.3)
    b.box('roof3', x, y0 + H / 2 + 0.14, front + 0.008, 0.02, H - 0.3, 0.012);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.box('frame', (sx * w) / 2, y0 + H / 2, bz + (sz * bd) / 2, 0.12, H, 0.12);
  b.box('frame', 0, y0 + H - 0.04, front + 0.03, w + 0.12, 0.1, 0.05);
  // the gambrel roof: eave, knee, ridge; two slopes a side, along z
  const eaveX = w / 2 + 0.2;
  const kneeX = w * 0.3;
  const eaveY = y0 + H - 0.05;
  const kneeY = eaveY + 1.45;
  const ridgeY = kneeY + 1.0;
  const zf = front + 0.25;
  const zb = front - bd - 0.25;
  const roof = tex('roof5', 'roof');
  const uv: [number, number][] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  for (const s of [-1, 1]) {
    const q = (ax: number, ay: number, bx: number, by: number) =>
      s > 0
        ? b.quad(
            roof,
            new Vector3(ax, ay, zf),
            new Vector3(ax, ay, zb),
            new Vector3(bx, by, zb),
            new Vector3(bx, by, zf),
            uv,
          )
        : b.quad(
            roof,
            new Vector3(-ax, ay, zb),
            new Vector3(-ax, ay, zf),
            new Vector3(-bx, by, zf),
            new Vector3(-bx, by, zb),
            uv,
          );
    q(eaveX, eaveY, kneeX, kneeY);
    q(kneeX, kneeY, 0, ridgeY);
  }
  // the gables (front and back), white trim along the roof's edges in front
  const gp = (z: number, facing: 1 | -1) => {
    const P = [
      new Vector3(-w / 2, eaveY, z),
      new Vector3(w / 2, eaveY, z),
      new Vector3(kneeX * (w / 2 / eaveX), kneeY - 0.05, z),
      new Vector3(0, ridgeY - 0.06, z),
      new Vector3(-kneeX * (w / 2 / eaveX), kneeY - 0.05, z),
    ];
    const [p0, p1, p2, p3, p4] = P as [Vector3, Vector3, Vector3, Vector3, Vector3];
    const tris: [Vector3, Vector3, Vector3][] = [
      [p0, p1, p2],
      [p0, p2, p3],
      [p0, p3, p4],
    ];
    for (const [a, c, e] of tris) {
      if (facing > 0) b.tri(wall, a, c, e);
      else b.tri(wall, a, e, c);
    }
  };
  gp(front, 1);
  gp(front - bd, -1);
  const tz = zf + 0.01;
  beamXY(b, 'frame', -eaveX, eaveY, -kneeX, kneeY, tz, 0.1, 0.06);
  beamXY(b, 'frame', -kneeX, kneeY, 0, ridgeY, tz, 0.1, 0.06);
  beamXY(b, 'frame', eaveX, eaveY, kneeX, kneeY, tz, 0.1, 0.06);
  beamXY(b, 'frame', kneeX, kneeY, 0, ridgeY, tz, 0.1, 0.06);
  // the big doors: a white frame, two leaves with white X braces, the track above
  const DW = 2.8;
  const DH = 2.3;
  const dy = y0 + 0.28 + DH / 2;
  const fz = front + 0.03;
  b.box('frame', 0, y0 + 0.28 + DH + 0.08, fz + 0.02, DW + 0.5, 0.08, 0.06);
  for (const s of [-1, 1]) {
    const cx = (s * DW) / 4;
    b.box(wall, cx, dy, fz, DW / 2 - 0.04, DH, 0.04);
    const l = cx - DW / 4 + 0.08;
    const r = cx + DW / 4 - 0.08;
    const bot = dy - DH / 2 + 0.08;
    const top = dy + DH / 2 - 0.08;
    for (const [ax, ay, bx2, by] of [
      [l, bot, r, bot],
      [l, top, r, top],
      [l, bot, l, top],
      [r, bot, r, top],
      [l, bot, r, top],
      [l, top, r, bot],
    ] as const)
      beamXY(b, 'frame', ax, ay, bx2, by, fz + 0.03, 0.08, 0.03);
  }
  // the hay loft door, the hoist beam and its pulley
  const ly = eaveY + 0.55;
  b.box(wall, 0, ly, fz, 1.1, 0.9, 0.04);
  for (const [ax, ay, bx2, by] of [
    [-0.5, ly - 0.4, 0.5, ly - 0.4],
    [-0.5, ly + 0.4, 0.5, ly + 0.4],
    [-0.5, ly - 0.4, -0.5, ly + 0.4],
    [0.5, ly - 0.4, 0.5, ly + 0.4],
    [-0.5, ly - 0.4, 0.5, ly + 0.4],
    [-0.5, ly + 0.4, 0.5, ly - 0.4],
  ] as const)
    beamXY(b, 'frame', ax, ay, bx2, by, fz + 0.03, 0.07, 0.03);
  b.box('timber', 0, ridgeY - 0.35, front + 0.35, 0.14, 0.14, 0.9);
  cylX(b, 'post', 0, ridgeY - 0.47, front + 0.7, 0.08, 0.06, 10);
  b.box('post', 0, ridgeY - 0.95, front + 0.7, 0.015, 0.9, 0.015);
  // the barn quilt between the loft door and the ridge: nested squares turned 45°
  const qy = kneeY + 0.2;
  boxZ(b, 'frame', 0, qy, fz, 0.62, 0.62, 0.03, Math.PI / 4);
  boxZ(b, 'gold', 0, qy, fz + 0.012, 0.44, 0.44, 0.03, Math.PI / 4);
  boxZ(b, 'roof2', 0, qy, fz + 0.024, 0.22, 0.22, 0.03, Math.PI / 4);
  // side windows (white frames), on both long sides
  for (const u of [-1.6, 0, 1.6]) {
    windowAt(b, 'left', bz + u, y0 + 1.75, w / 2, rng, null, false);
    windowAt(b, 'right', bz + u, y0 + 1.75, w / 2, rng, null, false);
  }
  // the cupola on the ridge with its louvres, a small pyramid roof and the weather vane
  const cz = bz;
  b.box(wall, 0, ridgeY + 0.3, cz, 0.8, 0.7, 0.8);
  for (const s of [-1, 1]) {
    b.box('frame', 0, ridgeY + 0.32, cz + s * 0.405, 0.5, 0.42, 0.02);
    b.box('frame', s * 0.405, ridgeY + 0.32, cz, 0.02, 0.42, 0.5);
  }
  b.cone('roof5', 0, ridgeY + 0.65, cz, 0.68, 0.5, 4, Math.PI / 4);
  b.cyl('post', 0, ridgeY + 1.1, cz, 0.018, 0.75, 6);
  b.box('post', 0, ridgeY + 1.6, cz, 0.5, 0.03, 0.03);
  b.box('post', 0.24, ridgeY + 1.6, cz, 0.1, 0.12, 0.02);
  b.box('post', 0, ridgeY + 1.45, cz, 0.3, 0.015, 0.015);
  b.box('post', 0, ridgeY + 1.45, cz, 0.015, 0.015, 0.3);
  // the concrete apron in front of the doors
  b.box('stone', 0, y0 + 0.02, front + 0.08, DW + 0.4, 0.04, 0.16);
  // the farm's name on a board over the doors
  b.box('timber', 0, y0 + 0.28 + DH + 0.32, fz + 0.03, 3.0, 0.36, 0.04);
  sign(ctx, 'TRANG TRẠI BÒ SỮA', 0, y0 + 0.28 + DH + 0.32, fz + 0.06, 2.9, 0.3, 'frame', 'timber');
  return {
    top: ridgeY + 1.75,
    features: ['barn', 'gambrelRoof', 'bigDoors', 'hayLoft', 'barnQuilt', 'cupola', 'weatherVane'],
  };
}

/* ---------- the farm's pieces ---------- */

/** A Holstein cow in the current frame, nose to +z; `graze` lowers the head to the grass. */
export function cow(b: Builder, rng: () => number, graze: boolean): void {
  const white = 'wall5';
  const black = 'hairBlack';
  // legs and hooves
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      b.cyl(white, sx * 0.16, 0.06, sz * 0.38, 0.06, 0.46, 8);
      b.cyl('post', sx * 0.16, 0, sz * 0.38, 0.065, 0.07, 8);
    }
  // the body and its black patches (caps poking out of the body)
  b.sphere(white, 0, 0.74, 0, 0.32, 0.27, 0.6, 14);
  const patches: [number, number, number, number][] = [
    [0.2, 0.82, 0.16, 0.19],
    [-0.21, 0.74, -0.22, 0.22],
    [0.18, 0.7, -0.34, 0.16],
    [-0.12, 0.92, 0.3, 0.16],
    [0.02, 0.98, -0.12, 0.14],
  ];
  for (const [x, y, z, r] of patches)
    b.sphere(black, x * (0.9 + rng() * 0.15), y, z + (rng() - 0.5) * 0.1, r, r * 0.8, r * 1.1, 8);
  // the udder, the tail with its tuft
  b.sphere('wall7', 0, 0.5, -0.32, 0.12, 0.09, 0.13, 8);
  b.box(white, 0, 0.62, -0.62, 0.03, 0.42, 0.03);
  b.sphere(black, 0, 0.4, -0.62, 0.04, 0.07, 0.04, 6);
  // the neck and the head (lowered when grazing)
  const hy = graze ? 0.32 : 0.9;
  const hz = graze ? 0.78 : 0.76;
  b.sphere(white, 0, (0.8 + hy) / 2 + 0.04, 0.55, 0.14, 0.16, 0.16, 10);
  b.box(white, 0, hy, hz, 0.24, 0.26, 0.32);
  b.sphere(black, 0.08, hy + 0.06, hz + 0.02, 0.09, 0.1, 0.12, 8);
  b.box('wall7', 0, hy - 0.08, hz + 0.18, 0.22, 0.13, 0.1);
  b.box('post', 0.06, hy - 0.06, hz + 0.235, 0.03, 0.03, 0.01);
  b.box('post', -0.06, hy - 0.06, hz + 0.235, 0.03, 0.03, 0.01);
  for (const s of [-1, 1]) {
    b.box('post', s * 0.12, hy + 0.06, hz + 0.1, 0.012, 0.04, 0.04);
    b.box(white, s * 0.18, hy + 0.08, hz - 0.06, 0.12, 0.05, 0.08);
    b.cone('wall3', s * 0.08, hy + 0.13, hz - 0.08, 0.025, 0.09, 6);
  }
}

/** A tractor in the current frame, nose to +z: big rear wheels, small front ones, bonnet, cab with a roof. */
function tractor(b: Builder, body: PaletteKey): void {
  // wheels with yellow hubs
  for (const s of [-1, 1]) {
    cylX(b, 'post', s * 0.42, 0.4, -0.32, 0.4, 0.2, 16);
    cylX(b, 'flower2', s * 0.53, 0.4, -0.32, 0.18, 0.02, 12);
    cylX(b, 'post', s * 0.36, 0.22, 0.52, 0.22, 0.14, 12);
    cylX(b, 'flower2', s * 0.44, 0.22, 0.52, 0.1, 0.02, 10);
    // fenders over the rear wheels
    b.box(body, s * 0.42, 0.82, -0.32, 0.24, 0.05, 0.86);
  }
  b.box(body, 0, 0.45, 0.05, 0.5, 0.3, 1.3);
  b.box(body, 0, 0.66, 0.38, 0.46, 0.34, 0.66);
  b.box('post', 0, 0.62, 0.72, 0.4, 0.26, 0.02);
  b.box('flat:lamp', 0.14, 0.72, 0.715, 0.08, 0.05, 0.01);
  b.box('flat:lamp', -0.14, 0.72, 0.715, 0.08, 0.05, 0.01);
  b.cyl('post', 0.14, 0.82, 0.5, 0.025, 0.42, 6);
  // the cab: four posts, glass, the seat, the roof
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) b.box('post', sx * 0.27, 1.05, -0.32 + sz * 0.27, 0.04, 0.6, 0.04);
  b.box('glass', 0, 1.1, -0.04, 0.52, 0.48, 0.02);
  b.box('glass', 0, 1.1, -0.6, 0.52, 0.48, 0.02);
  for (const s of [-1, 1]) b.box('glass', s * 0.27, 1.1, -0.32, 0.02, 0.48, 0.5);
  b.box(body, 0, 1.38, -0.32, 0.66, 0.06, 0.66);
  b.box('post', 0, 0.78, -0.4, 0.26, 0.08, 0.22);
}

/** A round hay bale lying on its side, its axis along x (`alongX`) or z. */
function roundBale(b: Builder, x: number, z: number, r: number, alongX: boolean, y = G): void {
  const len = r * 1.5;
  if (alongX) {
    cylX(b, 'wall3', x, y + r, z, r, len, 20);
    for (const s of [-1, 1]) cylX(b, 'court', x + (s * len) / 2, y + r, z, r * 0.9, 0.02, 20);
    for (const u of [-0.3, 0.3]) cylX(b, 'trunk', x + u * len, y + r, z, r + 0.008, 0.03, 20);
  } else {
    cylZ(b, 'wall3', x, y + r, z, r, len, 20);
    for (const s of [-1, 1]) cylZ(b, 'court', x, y + r, z + (s * len) / 2, r * 0.9, 0.02, 20);
    for (const u of [-0.3, 0.3]) cylZ(b, 'trunk', x, y + r, z + u * len, r + 0.008, 0.03, 20);
  }
}

/** A square hay bale (w along x) with its two twine bands, its bottom at y. */
function squareBale(b: Builder, x: number, y: number, z: number, w: number, d: number): void {
  b.box('wall3', x, y + 0.17, z, w, 0.34, d);
  for (const u of [-0.25, 0.25]) b.box('trunk', x + u * w, y + 0.17, z, 0.025, 0.35, d + 0.01);
}

/**
 * A small log cabin in the current frame (w × d, front = +z), a gable roof of `roof`, door, window, chimney (V26-107: also
 * the houses of the riverside village, `city-river.ts`).
 */
export function cabin(
  b: Builder,
  w: number,
  d: number,
  roof: string,
  rng: () => number,
  chimney: boolean,
): void {
  const h = 1.5;
  b.box('stone', 0, 0.06, 0, w + 0.1, 0.12, d + 0.1);
  b.box('wood', 0, 0.12 + h / 2, 0, w, h, d);
  b.push(0, 0.12, 0);
  logs(b, w, d, 0, h, 'trunk');
  b.pop();
  gable(b, roof, 'wood', w, d, 0.12 + h, 0.95, 0.22);
  b.box('door', -w * 0.22, 0.12 + 0.55, d / 2 + 0.03, 0.5, 1.1, 0.03);
  b.box('frame', -w * 0.22, 0.12 + 1.14, d / 2 + 0.04, 0.6, 0.06, 0.03);
  windowAt(b, 'front', w * 0.22, 0.12 + 0.85, d / 2 + 0.02, rng, 'leaf', true);
  windowAt(b, 'right', 0, 0.12 + 0.85, w / 2 + 0.02, rng, null, false);
  b.box('timber', -w * 0.22, 0.06, d / 2 + 0.25, 0.8, 0.12, 0.4);
  if (chimney) {
    b.box('stone', w * 0.3, 0.12 + h + 0.6, -d * 0.15, 0.3, 1.2, 0.3);
    b.box('kerb', w * 0.3, 0.12 + h + 1.22, -d * 0.15, 0.36, 0.06, 0.36);
  }
}

function farmhouse(b: Builder, w: number, d: number, rng: () => number): void {
  // a two-storey log house with a porch across its front (the porch is the box's front 0.8)
  const bd = d - 0.8;
  const bz = -d / 2 + bd / 2;
  const h = 2.5;
  b.push(0, 0, bz);
  b.box('stone', 0, 0.08, 0, w + 0.1, 0.16, bd + 0.1);
  b.box('wood', 0, 0.16 + h / 2, 0, w, h, bd);
  b.push(0, 0.16, 0);
  logs(b, w, bd, 0, h, 'trunk');
  b.pop();
  gable(b, tex('roof1', 'roof'), 'wood', w, bd, 0.16 + h, 1.3, 0.25);
  for (const u of [-1.3, 1.3])
    windowAt(b, 'front', u, 0.16 + 1.85, bd / 2 + 0.02, rng, 'leaf', true);
  windowAt(b, 'front', 0, 0.16 + 1.85, bd / 2 + 0.02, rng, 'leaf', false);
  windowAt(b, 'front', 1.1, 0.16 + 0.75, bd / 2 + 0.02, rng, 'leaf', false);
  for (const u of [-0.7, 0.7]) {
    windowAt(b, 'left', u, 0.16 + 0.75, w / 2 + 0.02, rng, null, false);
    windowAt(b, 'right', u, 0.16 + 1.85, w / 2 + 0.02, rng, null, false);
  }
  b.box('door', -0.5, 0.16 + 0.6, bd / 2 + 0.03, 0.56, 1.2, 0.03);
  b.box('stone', w / 2 - 0.5, 0.16 + h + 0.7, -0.3, 0.4, 1.6, 0.4);
  b.pop();
  // the porch: a deck, posts, a rail, a lean-to roof
  const pz = bz + bd / 2 + 0.4;
  b.box('timber', 0, 0.12, pz, w, 0.12, 0.8);
  for (const u of [-w / 2 + 0.12, -0.2, w / 2 - 0.12])
    b.box('wood', u, 0.75, pz + 0.32, 0.1, 1.2, 0.1);
  b.box('wood', w / 4 + 0.1, 0.55, pz + 0.34, w / 2 - 0.3, 0.05, 0.05);
  b.add(
    tex('roof1', 'roof'),
    unitBox(),
    new Matrix4().compose(
      new Vector3(0, 1.45, pz + 0.05),
      new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.32),
      new Vector3(w + 0.2, 0.06, 1.0),
    ),
  );
  // two rocking chairs and a milk can by the door
  for (const u of [0.6, 1.1]) {
    b.box('wood', u, 0.42, pz - 0.1, 0.3, 0.04, 0.3);
    b.box('wood', u, 0.62, pz - 0.25, 0.3, 0.4, 0.04);
  }
}

/** The open cow shed: posts, a low back wall, a grey roof, a straw floor, the feeding rail and manger, cows inside. */
function cowShed(b: Builder, w: number, d: number, rng: () => number): void {
  b.box('wall3', 0, 0.01, 0, w, 0.02, d);
  b.box('wood', 0, 0.5, -d / 2 + 0.06, w, 1.0, 0.12);
  for (const s of [-1, 1]) b.box('wood', (s * w) / 2 - s * 0.06, 0.5, 0, 0.12, 1.0, d);
  for (let x = -w / 2 + 0.1; x <= w / 2 - 0.1 + 1e-6; x += (w - 0.2) / 5)
    for (const z of [-d / 2 + 0.1, d / 2 - 0.1]) b.box('timber', x, 1.1, z, 0.14, 2.2, 0.14);
  gable(b, tex('roof5', 'roof'), 'wood', w, d, 2.2, 0.9, 0.3);
  // the feeding rail and the manger with hay along the front
  for (const y of [0.55, 0.95]) b.box('timber', 0, y, d / 2 - 0.1, w - 0.2, 0.06, 0.06);
  b.box('wood', 0, 0.2, d / 2 + 0.15, w - 0.4, 0.3, 0.4);
  b.box('wall3', 0, 0.36, d / 2 + 0.15, w - 0.5, 0.06, 0.32);
  for (let i = 0; i < 5; i++) {
    b.push(-w / 2 + 1.3 + i * ((w - 2.6) / 4), 0.02, d / 2 - 1.05, 0, 1);
    cow(b, rng, true);
    b.pop();
  }
}

function hayBarn(b: Builder, w: number, d: number): void {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      b.box('timber', (sx * (w - 0.2)) / 2, 1.2, (sz * (d - 0.2)) / 2, 0.14, 2.4, 0.14);
  gable(b, tex('roof2', 'roof'), 'timber', w, d, 2.4, 0.8, 0.25);
  // stacked square bales, a stepped pile
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 4 - (row > 1 ? 1 : 0); i++)
      for (const z of [-0.7, 0, 0.7])
        squareBale(b, -1.4 + i * 0.95 + (row > 1 ? 0.45 : 0), row * 0.34, z, 0.9, 0.6);
}

function silo(b: Builder, x: number, z: number, r: number, h: number): void {
  b.cyl('stone', x, G, z, r, h, 24);
  for (let y = 0.6; y < h; y += 0.7) b.cyl('kerb', x, G + y, z, r + 0.015, 0.05, 24);
  b.sphere('frame', x, G + h, z, r, r * 0.6, r, 20);
  b.cyl('frame', x, G + h + r * 0.55, z, 0.16, 0.18, 10);
  // the ladder towards the camera
  for (const s of [-1, 1]) b.box('post', x + s * 0.14, G + h / 2, z + r + 0.04, 0.03, h, 0.03);
  for (let y = 0.3; y < h; y += 0.3) b.box('post', x, G + y, z + r + 0.04, 0.28, 0.02, 0.02);
}

/**
 * The large windmill (a white smock mill) in the current frame at (x, z): a grass mound, a stone base, the tapering
 * octagonal tower with a gallery, a door and small windows, the cap, and the four lattice sails facing the camera (+z)
 * — built apart into `sails` (a group whose origin is the hub) so the scene can turn them.
 */
function windmill(
  b: Builder,
  x: number,
  z: number,
  r: number,
  rng: () => number,
): { hub: Vector3; sails: Builder; scale: number } {
  // the mill is drawn 1.6 × its base size, so that it stands above everything in the outskirts
  const k = 1.6;
  b.push(x, G, z, 0, k);
  b.cyl('grass2', 0, 0, 0, r / k, 0.35, 24, 0.82);
  b.cyl('stone', 0, 0.3, 0, 1.45, 0.95, 8);
  b.cyl('wall5', 0, 1.25, 0, 1.3, 5.0, 8, 0.48);
  b.cyl('frame', 0, 1.22, 0, 1.33, 0.08, 8);
  // the gallery round the tower with its rail
  const gy = 2.55;
  b.cyl('wood', 0, gy, 0, 1.9, 0.09, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const a2 = ((i + 1) / 8) * Math.PI * 2 + Math.PI / 8;
    const R = 1.82;
    b.box('timber', Math.sin(a) * R, gy + 0.3, Math.cos(a) * R, 0.06, 0.5, 0.06);
    const mx = ((Math.sin(a) + Math.sin(a2)) / 2) * R;
    const mz = ((Math.cos(a) + Math.cos(a2)) / 2) * R;
    b.box(
      'timber',
      mx,
      gy + 0.55,
      mz,
      0.06,
      0.06,
      2 * R * Math.sin(Math.PI / 8) + 0.06,
      (a + a2) / 2,
    );
  }
  // the door at the foot, small windows up the front
  b.box('door', 0, 0.82, 1.43, 0.6, 1.0, 0.04);
  b.box('frame', 0, 1.36, 1.44, 0.72, 0.08, 0.05);
  for (const [y, rr] of [
    [3.45, 1.02],
    [4.55, 0.86],
  ] as const) {
    b.box('frame', 0, y, rr + 0.02, 0.38, 0.48, 0.04);
    b.box('glass', 0, y, rr + 0.045, 0.28, 0.38, 0.02);
  }
  windowAt(b, 'right', 0, 3.45, 1.02, rng, null, false);
  // the cap and the hub's shaft
  const capY = 6.2;
  b.cyl('roof3', 0, capY, 0, 0.78, 0.25, 8);
  b.cone(tex('roof3', 'roof'), 0, capY + 0.25, 0, 0.95, 1.05, 8, Math.PI / 8);
  b.sphere('gold', 0, capY + 1.35, 0, 0.09, 0.09, 0.09, 8);
  const hubY = capY + 0.42;
  cylZ(b, 'post', 0, hubY, 0.78, 0.17, 0.7, 12);
  b.pop();
  // the sails: two crossed stocks, on each arm a lattice of bars and a white cloth, in the hub's frame (z = 0 plane)
  const sb = new Builder();
  sb.sphere('post', 0, 0, 0.12, 0.22, 0.22, 0.12, 10);
  for (let k = 0; k < 2; k++)
    boxZ(sb, 'wood', 0, 0, 0.02, 8.6, 0.16, 0.12, Math.PI / 4 + (k * Math.PI) / 2);
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const at = (along: number, side: number): [number, number] => [
      ux * along - uy * side,
      uy * along + ux * side,
    ];
    const [cx, cy] = at(2.6, 0.42);
    boxZ(sb, 'frame', cx, cy, -0.02, 3.3, 0.66, 0.02, a);
    const [ox, oy] = at(2.6, 0.78);
    boxZ(sb, 'wood', ox, oy, 0.03, 3.4, 0.05, 0.05, a);
    for (let t = 0.95; t <= 4.25; t += 0.55) {
      const [bx, by] = at(t, 0.39);
      boxZ(sb, 'wood', bx, by, 0.03, 0.05, 0.8, 0.05, a);
    }
  }
  return { hub: new Vector3(x, hubY * k, z + 1.2 * k), sails: sb, scale: k };
}

export function scarecrow(b: Builder, x: number, z: number): void {
  b.box('wood', x, G + 0.8, z, 0.06, 1.6, 0.06);
  b.box('wood', x, G + 1.15, z, 0.9, 0.05, 0.05);
  b.box('roof4', x, G + 1.05, z, 0.42, 0.45, 0.2);
  b.box('wall3', x, G + 0.78, z, 0.3, 0.1, 0.18);
  for (const s of [-1, 1]) b.box('roof4', x + s * 0.32, G + 1.15, z, 0.22, 0.13, 0.13);
  b.sphere('court', x, G + 1.45, z, 0.15, 0.17, 0.15, 10);
  b.disc('wall3', x, G + 1.56, z, 0.3, 16);
  b.cone('wall3', x, G + 1.56, z, 0.15, 0.22, 10);
}

/** A white egret standing in the water, facing `ry`. */
export function egret(b: Builder, x: number, z: number, ry: number): void {
  b.push(x, G, z, ry);
  for (const s of [-1, 1]) b.box('post', s * 0.04, 0.18, 0, 0.02, 0.34, 0.02);
  b.sphere('frame', 0, 0.42, -0.04, 0.11, 0.1, 0.18, 8);
  b.box('frame', 0, 0.58, 0.1, 0.04, 0.24, 0.04);
  b.sphere('frame', 0, 0.71, 0.13, 0.055, 0.05, 0.07, 8);
  b.box('flower2', 0, 0.7, 0.24, 0.02, 0.02, 0.14);
  b.pop();
}

/** A farmer bent over the young rice in a conical hat (nón lá), facing `ry`. */
export function farmer(b: Builder, x: number, z: number, ry: number): void {
  b.push(x, G, z, ry);
  for (const s of [-1, 1]) b.box('roof3', s * 0.07, 0.2, 0, 0.08, 0.4, 0.08);
  b.add(
    'roof4',
    unitBox(),
    new Matrix4().compose(
      new Vector3(0, 0.52, 0.08),
      new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.6),
      new Vector3(0.26, 0.4, 0.18),
    ),
  );
  b.sphere('court', 0, 0.68, 0.24, 0.08, 0.08, 0.08, 8);
  b.cone('wall3', 0, 0.68, 0.26, 0.24, 0.16, 12);
  for (const s of [-1, 1]) b.box('court', s * 0.12, 0.4, 0.26, 0.04, 0.2, 0.04);
  b.pop();
}

/**
 * The wet rice paddies: an earthen floor under them, each field a sheet of water inside a low earth rim with rice planted
 * in rows (young and sparse, lush, or ripening gold), the two wide bunds of packed earth crossing them, egrets, farmers
 * and a scarecrow.
 */
function paddies(b: Builder, l: CivicLayout, rng: () => number): void {
  const fields = boxOf(l, 'paddy');
  if (!fields.length) return;
  const x0 = Math.min(...fields.map((p) => p.x - p.w / 2)) - 0.25;
  const x1 = Math.max(...fields.map((p) => p.x + p.w / 2)) + 0.25;
  const z0 = Math.min(...fields.map((p) => p.z - p.d / 2)) - 0.25;
  const z1 = Math.max(...fields.map((p) => p.z + p.d / 2)) + 0.25;
  pad(b, tex('roof3', 'grass'), (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0.002, 0.35, G);
  const earth = tex('earth', 'grass'); // V26-111: brown earth, not the town's paving
  pad(b, earth, (x0 + x1) / 2, FARM_BUNDS.z, x1 - x0, 2 * FARM_BUNDS.half, 0.005, 0.5, G);
  pad(b, earth, FARM_BUNDS.x, (z0 + z1) / 2, 2 * FARM_BUNDS.half, z1 - z0, 0.005, 0.5, G);
  // the wide bunds meet the lane: a path from the lane down to the crossing
  pad(b, earth, FARM_BUNDS.x, (1.2 + z0) / 2, 2 * FARM_BUNDS.half, z0 - 1.2, 0.005, 0.5, G);
  fields.forEach((p, i) => {
    // the rim of earth and the water
    for (const s of [-1, 1]) {
      b.box('roof3', p.x, G + 0.05, p.z + (s * p.d) / 2, p.w, 0.1, 0.14);
      b.box('roof3', p.x + (s * p.w) / 2, G + 0.05, p.z, 0.14, 0.1, p.d);
    }
    b.box('roof4', p.x, G + 0.035, p.z, p.w - 0.1, 0.02, p.d - 0.1);
    // the rice: 0 just planted (short, sparse), 1 – 2 lush green, 3 ripening gold
    const stage = i % 7 === 3 ? 3 : i % 5 === 1 ? 0 : 1 + (i % 2);
    const key: PaletteKey =
      stage === 3 ? 'wall3' : stage === 0 ? 'leaf2' : i % 2 ? 'leaf' : 'leaf2';
    const step = stage === 0 ? 0.42 : 0.3;
    const h = stage === 0 ? 0.22 : stage === 3 ? 0.46 : 0.4;
    for (let x = p.x - p.w / 2 + 0.3; x < p.x + p.w / 2 - 0.2; x += step)
      for (let z = p.z - p.d / 2 + 0.3; z < p.z + p.d / 2 - 0.2; z += step) {
        const s = 0.85 + rng() * 0.3;
        b.cone(key, x + (rng() - 0.5) * 0.06, G + 0.03, z, 0.12 * s, h * s, 5, rng() * 3);
        if (stage === 3) b.sphere('flower2', x, G + 0.03 + h * s * 0.85, z, 0.05, 0.08, 0.05, 5);
      }
  });
  // life in the fields: egrets, two farmers planting, the scarecrow
  const spot = (i: number, u: number, v: number): [number, number] => {
    const p = fields[i % fields.length];
    return p ? [p.x + u * p.w, p.z + v * p.d] : [0, 0];
  };
  for (const [i, u, v, ry] of [
    [0, 0.2, -0.1, 0.5],
    [6, -0.25, 0.2, 2.4],
    [13, 0.1, 0.25, -1.2],
    [18, -0.2, -0.2, 3.0],
  ] as const) {
    const [x, z] = spot(i, u, v);
    egret(b, x, z, ry);
  }
  for (const [i, u, v, ry] of [
    [1, 0.15, 0.1, 0.3],
    [1, -0.2, -0.15, -0.4],
  ] as const) {
    const [x, z] = spot(i, u, v);
    farmer(b, x, z, ry);
  }
  const [sx, sz] = spot(9, 0, 0);
  scarecrow(b, sx, sz);
}

/** The farm's tractor with a hay trailer behind it (the pair runs along x, the tractor's nose +x). */
function haul(b: Builder, x: number, z: number, w: number): void {
  const k = 1.1;
  const L = w / k;
  b.push(x, G, z, 0, k);
  b.push(L / 2 - 0.85, 0, 0, Math.PI / 2);
  tractor(b, 'leaf');
  b.pop();
  const tx = -L / 2 + 1.1;
  b.box('wood', tx, 0.5, 0, 2.0, 0.1, 1.1);
  for (const s of [-1, 1]) b.box('wood', tx, 0.7, s * 0.53, 2.0, 0.3, 0.04);
  b.box('post', tx + 1.15, 0.45, 0, 0.35, 0.05, 0.05);
  for (const s of [-1, 1]) cylZ(b, 'post', tx, 0.25, s * 0.55, 0.25, 0.14, 12);
  roundBale(b, tx - 0.5, 0, 0.42, false, 0.55);
  roundBale(b, tx + 0.45, 0, 0.42, false, 0.55);
  b.pop();
}

/** The gate on "Đường vào trang trại": two log posts, a crossbeam, the hanging sign "TRANG TRẠI BÒ SỮA". */
function gate(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  const posts = discOf(l, 'gatepost');
  for (const p of posts) {
    b.cyl('wood', p.x, G, p.z, p.r, 3.1, 10);
    b.cone('timber', p.x, G + 3.1, p.z, p.r + 0.02, 0.18, 10);
  }
  const x = FARM_GATE.x;
  cylZ(b, 'wood', x, G + 2.85, 0, 0.13, 2 * FARM_GATE.half + 0.6, 10);
  for (const s of [-1, 1]) b.box('post', x + 0.05, G + 2.6, s * 0.95, 0.02, 0.4, 0.02);
  b.box('timber', x + 0.05, G + 2.25, 0, 0.06, 0.45, 2.1);
  sign(ctx, 'TRANG TRẠI BÒ SỮA', x + 0.09, G + 2.25, 0, 2.0, 0.38, 'frame', 'timber', Math.PI / 2);
  sign(ctx, 'TRANG TRẠI BÒ SỮA', x + 0.01, G + 2.25, 0, 2.0, 0.38, 'frame', 'timber', -Math.PI / 2);
}

/**
 * Draws the farm of `CIVIC_LAYOUTS` (kind 'farm') into the context's group (the barn is the item #19, `buildBarn`).
 * Returns the meshes the scene treats like the town (taps on them find the ground).
 */
export function buildFarm(ctx: CivicContext): { meshes: Mesh[] } {
  const b = new Builder();
  const rng = seeded(7012);
  const l = CIVIC_LAYOUTS.find((c) => c.kind === 'farm');
  let mill: { hub: Vector3; sails: Builder; scale: number } | null = null;
  if (l) {
    const { x0 } = l.r;
    // the lane and the yard (packed earth), the stubble field of the hay
    const earth = tex('earth', 'grass'); // V26-111: brown earth, not the town's paving
    pad(b, earth, (FARM_GATE.x + x0 + 34) / 2, 0, x0 + 34 - FARM_GATE.x, 2.4, 0.004, 0.5, G);
    pad(b, earth, x0 + 20.5, -3.1, 19, 3.8, 0.003, 0.5, G);
    pad(b, tex('wall3', 'grass'), x0 + 19.5, -26.6, 31, 4.8, 0.003, 0.35, G);
    gate(b, l, ctx);
    fences(b, l, 0.85, 'timber', 'wood', 1.25, G, 0.045);
    for (const h of boxOf(l, 'farmhouse')) {
      b.push(h.x, G, h.z);
      farmhouse(b, h.w, h.d, rng);
      b.pop();
    }
    const roofs = [tex('roof3', 'roof'), tex('roof1', 'roof'), tex('roof4', 'roof')];
    boxOf(l, 'cabin').forEach((c, i) => {
      b.push(c.x, G, c.z);
      cabin(b, c.w, c.d, roofs[i % roofs.length] ?? 'roof3', rng, i !== 1);
      b.pop();
    });
    for (const s of boxOf(l, 'shed')) {
      b.push(s.x, G, s.z);
      cowShed(b, s.w, s.d, rng);
      b.pop();
    }
    for (const h of boxOf(l, 'haybarn')) {
      b.push(h.x, G, h.z);
      hayBarn(b, h.w, h.d);
      b.pop();
    }
    for (const s of boxOf(l, 'bales')) {
      squareBale(b, s.x - 0.45, G, s.z, 0.85, s.d);
      squareBale(b, s.x + 0.45, G, s.z, 0.85, s.d);
      squareBale(b, s.x, G + 0.34, s.z, 0.85, s.d);
    }
    for (const c of boxOf(l, 'cans'))
      for (const u of [-0.3, 0, 0.3]) {
        b.cyl('stone', c.x + u, G, c.z, 0.13, 0.42, 12, 0.8);
        b.cyl('frame', c.x + u, G + 0.42, c.z, 0.09, 0.08, 12);
      }
    boxOf(l, 'tractor').forEach((t, i) => {
      b.push(t.x, G, t.z, t.d > t.w ? 0 : Math.PI / 2, 1.18);
      tractor(b, i === 0 ? 'brand' : 'leaf');
      b.pop();
    });
    for (const h of boxOf(l, 'haul')) haul(b, h.x, h.z, h.w);
    discOf(l, 'bale').forEach((d, i) => roundBale(b, d.x, d.z, d.r, i % 2 === 0));
    for (const s of discOf(l, 'silo')) silo(b, s.x, s.z, s.r, s.r > 1 ? 6.2 : 5.2);
    paddies(b, l, rng);
    for (const m of discOf(l, 'mill')) mill = windmill(b, m.x, m.z, m.r, rng);
  }
  const meshes = b.meshes(ctx.material);
  for (const m of meshes) ctx.group.add(m);
  // the windmill's sails turn slowly (an animated part: still under reduced motion or a low frame rate)
  if (mill) {
    const sails = new Group();
    sails.position.copy(mill.hub);
    sails.scale.setScalar(mill.scale);
    for (const m of mill.sails.meshes(ctx.material)) sails.add(m);
    ctx.group.add(sails);
    ctx.animated?.push({ obj: sails, kind: 'sails', phase: 0 });
  }
  return { meshes };
}
