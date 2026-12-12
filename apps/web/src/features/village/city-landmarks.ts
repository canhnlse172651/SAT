/**
 * V26-71 (owner 2026-12-01: «tôi muốn các tòa nhà trong chủ đề trò chuyện đều xây lớn và đặc biệt hết luôn») — every
 * topic building of the town is a landmark on 2 × 2 blocks of its own, like the hospital (V26-70, `buildHospital`):
 *  - conv1 Nhà hàng: an L-shaped restaurant (V26-73) in the new Chinese style (V26-84) — red columns, lattice, tiled
 *    roofs with gold eaves, lanterns, a horse-head gable on the wing, like a modern hotpot house;
 *  - conv2 Khách sạn: a glass hotel tower over a podium, a crown with 酒店, a porte-cochère and a revolving door;
 *  - conv3 Siêu thị & chợ: a market hall under a glass barrel vault, a red portal 超市, two market wings 市场;
 *  - conv4 Trà sữa & cà phê: a round glass café pavilion with a giant milk-tea cup on its roof, two kiosks 奶茶 / 咖啡;
 *  - conv5 Đi lại & hỏi đường: a transport hub 交通中心 under a gull-wing roof on tree columns, with a big clock;
 *  - conv7 Ngân hàng & bưu điện: a columned bank 银行 with a pediment beside the post office 邮局 and its clock tower.
 * Each keeps the feature keys of its V26-57 checklist (spec 022 §7) in `ItemArt.features`; the things in front of the
 * place (terrace, stalls, taxis, ATM…) stand on its forecourt (`buildTopicCourtsSteps`, laid out by `@sat/shared`
 * `CIVIC_LAYOUTS`, so the walk keeps clear of them). Item frame: footprint centred, ground y = 0, front = +z.
 */
import { type Mesh, Matrix4, Quaternion, Vector3 } from 'three';
import { type CivicLayout, RESTAURANT_WING, SOUTH_PLANS, seeded } from '@sat/shared';
import {
  type Builder,
  type ItemArt,
  type PaletteKey,
  tex,
  unitBox,
  unitCyl,
  windowAt,
} from './city-art';
import {
  type CivicContext,
  GROUND,
  beamXY,
  boxOf,
  car,
  discOf,
  eachLayoutSteps,
  flagpole,
  fountain,
  pad,
  sign,
} from './city-civic';
import { type PlaceContext, Place, cylX, cylZ, tilted, wheels } from './city-places';
import {
  TEMPLE_KEYS,
  bambooGrove,
  curvedRoof,
  gables,
  hangingLantern,
  ridge,
  stoneLantern,
} from '../temple/temple-model';
import type { ItemId } from './village-items';

/* ---------- small pieces ---------- */

const Zaxis = new Vector3(0, 0, 1);

/** A box turned about z in the current frame. */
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
      new Quaternion().setFromAxisAngle(Zaxis, az),
      new Vector3(w, h, d),
    ),
  );
}

/** A glass wall facing +z at (x, y, z) with a frame and `cols` × `rows` mullions. */
function glassWall(
  b: Builder,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  cols: number,
  rows: number,
  frame: PaletteKey = 'frame',
): void {
  b.box('glass', x, y, z, w, h, 0.03);
  for (let i = 0; i <= cols; i++)
    b.box(frame, x - w / 2 + (i * w) / cols, y, z + 0.02, 0.05, h, 0.03);
  for (let j = 0; j <= rows; j++)
    b.box(frame, x, y - h / 2 + (j * h) / rows, z + 0.02, w, 0.05, 0.03);
}

/**
 * V26-76: windows on a building's back wall (the face at z = `zBack`, < 0), for the landmarks that turned to face the
 * town's centre and show their back to the camera; `us` are x positions in the item's frame.
 */
function backWindows(
  b: Builder,
  rng: () => number,
  us: readonly number[],
  ys: readonly number[],
  zBack: number,
): void {
  b.push(0, 0, 0, Math.PI);
  for (const y of ys) for (const u of us) windowAt(b, 'front', -u, y, -zBack, rng, null, false);
  b.pop();
}

/** A row of round columns standing on y0 at the x positions, along the line z. */
function columns(
  b: Builder,
  key: PaletteKey,
  xs: readonly number[],
  z: number,
  y0: number,
  h: number,
  r: number,
  base: PaletteKey = 'stone',
): void {
  for (const x of xs) {
    b.box(base, x, y0 + 0.06, z, r * 2.6, 0.12, r * 2.6);
    b.cyl(key, x, y0 + 0.12, z, r, h - 0.24, 14);
    b.box(base, x, y0 + h - 0.06, z, r * 2.6, 0.12, r * 2.6);
  }
}

/** A clock face (dial + hands at ten past ten) facing +z, radius r. */
function clock(b: Builder, x: number, y: number, z: number, r: number): void {
  cylZ(b, 'gold', x, y, z, r + 0.05, 0.05, 24);
  cylZ(b, 'frame', x, y, z + 0.03, r, 0.04, 24);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    b.box(
      'post',
      x + Math.sin(a) * r * 0.82,
      y + Math.cos(a) * r * 0.82,
      z + 0.055,
      0.03,
      0.03,
      0.01,
    );
  }
  beamXY(b, 'post', x, y, x - r * 0.45, y + r * 0.25, z + 0.06, 0.05, 0.01);
  beamXY(b, 'post', x, y, x + r * 0.3, y + r * 0.62, z + 0.065, 0.035, 0.01);
}

/* ---------- conv1 — Nhà hàng: the restaurant (V26-84: neo-classical Chinese, like a hotpot house) ---------- */

/** A lattice screen (窗棂) facing +z: a frame, `cols` × `rows` bars and a smaller square in the middle. */
function lattice(
  b: Builder,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  cols: number,
  rows: number,
  key: PaletteKey = 'timber',
): void {
  for (const s of [-1, 1]) {
    b.box(key, x + (s * w) / 2, y, z, 0.04, h, 0.02);
    b.box(key, x, y + (s * h) / 2, z, w, 0.04, 0.02);
  }
  for (let i = 1; i < cols; i++) b.box(key, x - w / 2 + (i * w) / cols, y, z, 0.025, h, 0.02);
  for (let j = 1; j < rows; j++) b.box(key, x, y - h / 2 + (j * h) / rows, z, w, 0.025, 0.02);
  const m = Math.min(w, h) * 0.38;
  for (const s of [-1, 1]) {
    b.box(key, x + (s * m) / 2, y, z + 0.005, 0.03, m, 0.02);
    b.box(key, x, y + (s * m) / 2, z + 0.005, m, 0.03, 0.02);
  }
}

/** A guardian stone lion (石狮) on its pedestal, facing +z, standing on y. */
function stoneLion(b: Builder, x: number, y: number, z: number): void {
  b.box('stone', x, y + 0.16, z, 0.46, 0.32, 0.58);
  b.box('kerb', x, y + 0.34, z, 0.5, 0.04, 0.62);
  b.sphere('stone', x, y + 0.58, z - 0.08, 0.19, 0.22, 0.22, 10);
  b.sphere('stone', x, y + 0.88, z + 0.03, 0.18, 0.18, 0.17, 10);
  b.sphere('kerb', x, y + 0.86, z + 0.18, 0.08, 0.07, 0.06, 8);
  for (const s of [-1, 1]) b.box('stone', x + s * 0.09, y + 0.5, z + 0.14, 0.08, 0.32, 0.08);
  b.sphere('gold', x + 0.1, y + 0.52, z + 0.2, 0.07, 0.07, 0.07, 8);
}

/** A stepped horse-head gable wall (马头墙) facing +z: white tiers from y0, each capped with dark tiles turned up. */
function horseHeadWall(
  b: Builder,
  x: number,
  y0: number,
  z: number,
  tiers: readonly (readonly [number, number])[],
): void {
  for (const [tw, top] of tiers) {
    b.box('wall5', x, (y0 + top) / 2, z, tw, top - y0, 0.24);
    b.box('timber', x, top - 0.04, z, tw + 0.06, 0.08, 0.3);
    b.box(TEMPLE_KEYS.tiles, x, top + 0.07, z, tw + 0.22, 0.14, 0.44);
    b.box('post', x, top + 0.17, z, tw + 0.1, 0.08, 0.16);
    for (const s of [-1, 1])
      boxZ(b, TEMPLE_KEYS.tiles, x + s * (tw / 2 + 0.16), top + 0.13, z, 0.3, 0.1, 0.44, s * 0.45);
  }
}

function restaurant(pl: Place, w: number, d: number, rng: () => number): ItemArt {
  // V26-84 (owner 2026-12-01: «Thiết kế lại nhà hàng theo phong cách tân cổ điển, kết hợp truyền thống và hiện đại như
  // các nhà hàng lẩu theo phong cách Trung Quốc»): the same L (V26-73) — the main building across the back, the wing
  // forward on the east — in the new Chinese style 新中式: a grey stone plinth; glass ground floors between dark timber
  // mullions under lattice transoms, red lacquer columns in front; a tiled skirt eave with gold edges and red lanterns;
  // a dark timber upper floor with white panels, red-framed lattice windows and a round moon window; the black-and-gold
  // plaque 餐厅 over the door; a hip-and-gable roof of dark tiles with upturned gold eaves, red gables and a ridge with
  // its ornaments. The wing: white walls, a stepped horse-head gable 马头墙 at its street end with the red sign 火锅, a
  // tiled gable roof, red columns and lanterns along its court side. Stone lions at the door, a bamboo grove at the west
  const { b } = pl;
  // V26-87: drawn facing south in its own frame (the group turns it) — the south-facing plan, like its wing
  const plan = SOUTH_PLANS.conv1;
  const ex = plan.door.x - plan.x;
  const plinth = 0.15;
  const back = -d / 2;
  const GH = 2.2;
  const UH = 2.2;
  const STONE = TEMPLE_KEYS.stone;
  const TILES = TEMPLE_KEYS.tiles;
  // ---- the main building: ground floor ----
  const GW = w - 2.4;
  const GD = 5.4;
  const gz = back + 0.2 + GD / 2;
  const gf = gz + GD / 2;
  b.box(STONE, 0, plinth / 2, gz + 0.4, w - 0.2, plinth, GD + 0.8, 0, 0.5);
  b.box('wall5', 0, plinth + GH / 2, gz - 0.2, GW - 0.2, GH, GD - 0.6);
  const bays = 10;
  const bay = (GW - 1.2) / bays;
  const bx0 = -GW / 2 + 0.6;
  for (let i = 0; i < bays; i++) {
    const x = bx0 + (i + 0.5) * bay;
    if (Math.abs(x - ex) < 0.9) continue;
    b.box('glass', x, plinth + 0.85, gf - 0.27, bay - 0.06, 1.6, 0.03);
    b.box('flat:lamp', x, plinth + 1.4, gf - 0.3, bay - 0.12, 0.08, 0.01);
    b.box('timber', x, plinth + 1.92, gf - 0.27, bay, 0.56, 0.04);
    lattice(b, x, plinth + 1.92, gf - 0.24, bay - 0.18, 0.42, 3, 2, 'gold');
  }
  for (let i = 0; i <= bays; i++)
    b.box('timber', bx0 + i * bay, plinth + 1.1, gf - 0.25, 0.07, 2.2, 0.06);
  b.box('glass', -GW / 2 + 0.1, plinth + 1.05, gz - 0.2, 0.03, 1.9, GD - 0.8);
  // red lacquer columns on stone bases along the front, clear of the door
  for (let i = 0; i <= bays; i += 2) {
    const x = bx0 + i * bay;
    if (Math.abs(x - ex) < 0.85) continue;
    b.cyl('stone', x, plinth, gf + 0.12, 0.18, 0.12, 12);
    b.cyl('brand', x, plinth + 0.12, gf + 0.12, 0.12, GH - 0.1, 14);
  }
  pl.feature('neoChinese', 'glassFront', 'windowTable', 'redColumns', 'lattice');
  // the bamboo grove at the west end, in a dark planter
  const gwx = -GW / 2 - 0.55;
  b.box('timber', gwx, plinth + 0.2, gf - 0.6, 0.95, 0.4, 1.3);
  b.box('trunk', gwx, plinth + 0.41, gf - 0.6, 0.85, 0.02, 1.2);
  b.push(gwx, plinth + 0.4, gf - 0.6);
  bambooGrove(b, rng, 0.55, 2.7, 10);
  b.pop();
  pl.feature('bamboo', 'greenWall');
  // the entrance: a red door frame, glass doors with a gold seam, the steps, two stone lions
  b.box('brand', ex, plinth + 1.0, gf - 0.24, 1.6, 2.05, 0.06);
  b.box('glass', ex, plinth + 0.92, gf - 0.2, 1.2, 1.78, 0.02);
  b.box('gold', ex, plinth + 0.92, gf - 0.18, 0.03, 1.7, 0.01);
  for (const s of [-1, 1]) b.box('gold', ex + s * 0.2, plinth + 0.95, gf - 0.17, 0.03, 0.4, 0.02);
  b.box(STONE, ex, plinth / 2, gf + 0.95, 3.0, plinth, 1.0, 0, 0.5);
  for (const s of [-1, 1]) stoneLion(b, ex + s * 1.3, plinth, gf + 0.8);
  pl.feature('stoneLions');
  // the skirt eave over the ground floor: dark tiles, gold edges; red lanterns hang from it
  const sy = plinth + GH;
  const skirtCap = 0.35;
  const skirt = curvedRoof(
    b,
    TILES,
    0,
    sy,
    gz,
    { w: GW + 0.9, d: GD + 0.9, rise: 1.0, cap: skirtCap, lift: 0.5 },
    'gold',
  );
  const lant = (x: number, z: number, g: number) => {
    b.push(x, sy - 0.04, z);
    hangingLantern(b, g);
    b.pop();
  };
  for (let i = 1; i < bays; i += 2) {
    const x = bx0 + i * bay;
    if (Math.abs(x - ex) > 1.2) lant(x, gf + 0.3, 0.55);
  }
  for (const s of [-1, 1]) lant(ex + s * 0.95, gf + 0.32, 0.7);
  pl.feature('awning', 'lanterns');
  // ---- the main building: upper floor ----
  const inset = (skirtCap * (GD + 0.9)) / 2;
  const UW = GW + 0.9 - 2 * inset;
  const UD = GD + 0.9 - 2 * inset;
  const uz = gz;
  const uf = uz + UD / 2;
  const uy = skirt.top;
  b.box('timber', 0, uy + UH / 2, uz, UW, UH, UD);
  const ub = 8;
  const ubw = UW / ub;
  const wy = uy + UH / 2;
  const moonX = 0;
  for (let i = 0; i < ub; i++) {
    const x = -UW / 2 + (i + 0.5) * ubw;
    b.box('wall5', x, wy, uf + 0.005, ubw - 0.16, UH - 0.24, 0.02);
    if (Math.abs(x - ex) < 1.95 || Math.abs(x - moonX) < 1.0) continue;
    b.box('brand', x, wy + 0.05, uf + 0.02, ubw - 0.42, UH - 0.62, 0.02);
    b.box('glass', x, wy + 0.05, uf + 0.03, ubw - 0.52, UH - 0.72, 0.02);
    lattice(b, x, wy + 0.05, uf + 0.045, ubw - 0.56, UH - 0.76, 3, 4);
  }
  for (let i = 0; i <= ub; i++) b.box('timber', -UW / 2 + i * ubw, wy, uf + 0.03, 0.1, UH, 0.07);
  // the round moon window with its lattice
  cylZ(b, 'timber', moonX, wy, uf + 0.02, 0.62, 0.05, 32);
  cylZ(b, 'brand', moonX, wy, uf + 0.035, 0.56, 0.04, 32);
  cylZ(b, 'glass', moonX, wy, uf + 0.05, 0.5, 0.02, 32);
  lattice(b, moonX, wy, uf + 0.07, 0.66, 0.66, 4, 4);
  pl.feature('moonWindow');
  // the side walls: white panels with one lattice window each
  for (const s of [-1, 1]) {
    b.push(s * (UW / 2), 0, uz, (s * Math.PI) / 2);
    b.box('wall5', 0, wy, 0.005, UD - 0.24, UH - 0.24, 0.02);
    b.box('brand', 0, wy + 0.05, 0.02, 1.1, UH - 0.62, 0.02);
    b.box('glass', 0, wy + 0.05, 0.03, 1.0, UH - 0.72, 0.02);
    lattice(b, 0, wy + 0.05, 0.045, 0.96, UH - 0.76, 4, 4);
    b.pop();
  }
  // the plaque 餐厅 over the door: black lacquer, a gold frame, gold characters
  const py = wy + 0.05;
  b.box('gold', ex, py, uf + 0.08, 3.1, 1.16, 0.06);
  b.box('post', ex, py, uf + 0.12, 2.9, 0.96, 0.04);
  pl.sign('餐厅', ex, py, uf + 0.15, 2.6, 0.82, 'gold', 'post');
  pl.feature('sign');
  // the hip-and-gable roof: dark tiles, upturned gold eaves, red gables, the ridge with its ornaments
  const ry = uy + UH;
  b.box('timber', 0, ry + 0.05, uz, UW + 0.2, 0.1, UD + 0.2);
  for (let i = 0; i < 18; i++)
    b.box(
      i % 2 ? 'gold' : 'brand',
      -UW / 2 + 0.3 + (i * (UW - 0.6)) / 17,
      ry + 0.14,
      uf + 0.05,
      0.22,
      0.14,
      0.2,
    );
  const RG = 0.42;
  const roof = curvedRoof(
    b,
    TILES,
    0,
    ry + 0.18,
    uz,
    { w: UW + 1.2, d: UD + 1.2, rise: 2.7, lift: 0.85, gable: RG },
    'gold',
  );
  gables(b, 0, uz, roof.ridgeHalf, roof.gableY, roof.top, ((UD + 1.2) / 2) * (1 - RG));
  const top = ridge(b, 0, roof.top, uz, roof.ridgeHalf, 0.4, 'gold', 'awning');
  pl.feature('tiledRoof', 'goldEaves', 'redGables');
  // ---- the wing (the L's other arm), joined to the main building's front ----
  const W = RESTAURANT_WING;
  const wx = W.x - plan.x;
  const wz0 = gf - 0.3;
  const wz1 = W.z - plan.z + W.d / 2;
  const wzc = (wz0 + wz1) / 2;
  const wd = wz1 - wz0;
  b.box(STONE, wx, plinth / 2, wzc, W.w, plinth, wd, 0, 0.5);
  b.box('wall5', wx + 0.6, plinth + GH / 2, wzc, W.w - 1.4, GH, wd - 0.6);
  // the court (west) side: glass bays between dark mullions under gold lattice transoms
  for (let z = wz0 + 0.6; z < wz1 - 0.3; z += 1.0) {
    const x = wx - W.w / 2 + 0.12;
    b.box('glass', x, plinth + 0.85, z + 0.5, 0.03, 1.6, 0.94);
    b.box('flat:lamp', x + 0.03, plinth + 1.4, z + 0.5, 0.01, 0.08, 0.86);
    b.box('timber', x, plinth + 1.92, z + 0.5, 0.04, 0.56, 1.0);
    b.push(x - 0.03, 0, z + 0.5, -Math.PI / 2);
    lattice(b, 0, plinth + 1.92, 0, 0.82, 0.42, 3, 2, 'gold');
    b.pop();
    b.box('timber', x, plinth + 1.1, z, 0.06, 2.2, 0.06);
  }
  // the street end: glass under a lattice transom; the east side: glass between mullions
  glassWall(b, wx, plinth + 0.85, wz1 - 0.05, W.w - 0.4, 1.6, 4, 1, 'timber');
  b.box('timber', wx, plinth + 1.92, wz1 - 0.05, W.w - 0.4, 0.56, 0.04);
  lattice(b, wx, plinth + 1.92, wz1 - 0.02, W.w - 0.6, 0.42, 8, 2, 'gold');
  b.box('glass', wx + W.w / 2 - 0.12, plinth + 1.05, wzc, 0.03, 1.9, wd - 0.8);
  for (let z = wz0 + 0.5; z < wz1; z += 1.2)
    b.box('timber', wx + W.w / 2 - 0.1, plinth + 1.05, z, 0.05, 2.0, 0.05);
  // the wing's skirt eave (turned: its long side runs along z), red columns and lanterns under it on the court side
  b.push(wx, sy, wzc, Math.PI / 2);
  const wskirt = curvedRoof(
    b,
    TILES,
    0,
    0,
    0,
    { w: wd + 0.9, d: W.w + 0.9, rise: 1.0, cap: skirtCap, lift: 0.5 },
    'gold',
  );
  b.pop();
  for (let z = wz0 + 1.2; z <= wz1 - 0.2; z += 1.5) {
    const x = wx - W.w / 2 - 0.05;
    b.cyl('stone', x, plinth, z, 0.16, 0.1, 12);
    b.cyl('brand', x, plinth + 0.1, z, 0.1, GH - 0.08, 12);
    if (z + 0.75 < wz1 - 0.3) lant(x - 0.25, z + 0.75, 0.5);
  }
  // the wing's upper floor: white walls on dark timber, a band of lattice windows on the court side
  const winset = (skirtCap * (W.w + 0.9)) / 2;
  const WW = W.w + 0.9 - 2 * winset;
  const wu0 = uf - 0.1;
  const wu1 = wz1 + 0.45 - winset;
  const wuc = (wu0 + wu1) / 2;
  const wuy = sy + wskirt.top;
  const WUH = ry - wuy;
  b.box('wall5', wx, wuy + WUH / 2, wuc, WW, WUH, wu1 - wu0);
  for (const s of [-1, 1])
    b.box('timber', wx + (s * WW) / 2, wuy + WUH / 2, wu1 - 0.04, 0.1, WUH, 0.1);
  b.box('timber', wx, ry - 0.06, wuc, WW + 0.06, 0.12, wu1 - wu0 + 0.06);
  b.push(wx - WW / 2, 0, 0, -Math.PI / 2);
  for (let z = wu0 + 1.0; z < wu1 - 0.6; z += 1.3) {
    b.box('brand', z, wuy + WUH / 2, 0.02, 0.86, WUH - 0.6, 0.02);
    b.box('glass', z, wuy + WUH / 2, 0.03, 0.76, WUH - 0.7, 0.02);
    lattice(b, z, wuy + WUH / 2, 0.045, 0.72, WUH - 0.74, 3, 4);
  }
  b.pop();
  // the tiled gable roof along the wing (turned), ending at the horse-head wall
  const WR = 0.05;
  b.push(wx, ry + 0.05, wuc, Math.PI / 2);
  const wroof = curvedRoof(
    b,
    TILES,
    0,
    0,
    0,
    { w: wu1 - wu0 + 0.4, d: WW + 1.1, rise: 1.9, lift: 0.3, gable: WR },
    'gold',
  );
  // its ridge with gold ornaments, short of the horse-head wall
  ridge(b, 0, wroof.top, 0, wroof.ridgeHalf - 0.6, 0.32, 'gold', null);
  b.pop();
  const zw = wu1 + 0.24;
  const eave = ry + 0.05;
  const rise = wroof.top;
  const wtop = eave + rise;
  horseHeadWall(b, wx, wuy - 0.05, zw, [
    [WW + 1.3, eave + 0.3],
    [(WW + 1.3) * 0.62, eave + rise * 0.55 + 0.3],
    [(WW + 1.3) * 0.28, wtop + 0.35],
  ]);
  // the red sign 火锅 with a gold frame on the horse-head wall, a round grille window above it
  const fy = wuy + WUH / 2;
  b.box('gold', wx, fy, zw + 0.13, 1.9, 0.98, 0.04);
  b.box('brand', wx, fy, zw + 0.15, 1.78, 0.86, 0.04);
  pl.sign('火锅', wx, fy, zw + 0.18, 1.6, 0.74, 'gold', 'brand');
  cylZ(b, 'timber', wx, eave + rise * 0.55 - 0.1, zw + 0.12, 0.3, 0.04, 24);
  lattice(b, wx, eave + rise * 0.55 - 0.1, zw + 0.15, 0.34, 0.34, 2, 2);
  pl.feature('lShape', 'wing', 'horseHeadWall', 'whiteWalls');
  // NFR-17 (QA): where the visible checklist features stand
  pl.mark('sign', ex, py, uf + 0.15, 3.1, 1.16, 0.2);
  pl.mark('stoneLions', ex, plinth + 0.5, gf + 0.8, 3.2, 1.0, 0.7);
  pl.mark('lanterns', 0, sy - 0.3, gf + 0.3, GW, 0.7, 0.4);
  pl.mark('moonWindow', moonX, wy, uf + 0.05, 0.7, 0.7, 0.1);
  pl.mark('horseHeadWall', wx, (wuy + wtop) / 2, zw, WW + 1.3, wtop - wuy + 0.4, 0.5);
  pl.mark('bamboo', gwx, plinth + 1.5, gf - 0.6, 1.0, 3.0, 1.3);
  return pl.art(Math.max(top, wtop + 0.5) + 0.4);
}

/* ---------- conv2 — Khách sạn: the hotel tower ---------- */

function hotel(pl: Place, w: number, d: number): ItemArt {
  const { b } = pl;
  const PH = 2.2;
  const pd = d - 1.8;
  const pz = -d / 2 + pd / 2;
  const pf = pz + pd / 2;
  // the podium: two storeys, a glass ground floor, a gold band
  b.box('stone', 0, 0.06, pz, w + 0.1, 0.12, pd + 0.1);
  b.box('wall6', 0, PH / 2, pz, w, PH, pd);
  glassWall(b, -3.2, 0.75, pf + 0.01, 3.6, 1.2, 4, 1);
  glassWall(b, 3.2, 0.75, pf + 0.01, 3.6, 1.2, 4, 1);
  for (const u of [-4.2, -3.2, -2.2, 2.2, 3.2, 4.2])
    windowAt(b, 'front', u, 1.75, pf, () => 0.5, null, false);
  b.box('gold', 0, PH - 0.06, pf + 0.02, w + 0.04, 0.12, 0.06);
  // the tower: glass between white floor bands, fins on the front, balconies on its corners
  const TW = 6.4;
  const TD = 4.0;
  const tz = -d / 2 + 0.2 + TD / 2;
  const tf = tz + TD / 2;
  const floors = 8;
  const fh = 0.62;
  const TH = PH + floors * fh;
  b.box('glass', 0, (PH + TH) / 2, tz, TW, TH - PH, TD);
  for (let i = 0; i <= floors; i++) {
    const y = PH + i * fh;
    b.box('frame', 0, y, tz, TW + 0.06, 0.09, TD + 0.06);
  }
  for (let k = -3; k <= 3; k++)
    b.box('frame', (k * TW) / 7, (PH + TH) / 2, tf + 0.04, 0.06, TH - PH, 0.08);
  let balconies = 0;
  for (let i = 1; i < floors; i++)
    for (const s of [-1, 1]) {
      const x = s * (TW / 2 - 0.55);
      const y = PH + i * fh;
      b.box('frame', x, y, tf + 0.2, 1.0, 0.05, 0.4);
      b.box('glass', x, y + 0.17, tf + 0.39, 1.0, 0.3, 0.02);
      balconies += 1;
    }
  pl.feature('storeys4', 'tower', 'windowRows', `balconies${balconies}`);
  // the crown with the sign 酒店 and a gold spire
  b.box('navy', 0, TH + 0.35, tz, TW - 1.0, 0.7, TD - 0.8);
  b.box('gold', 0, TH + 0.72, tz, TW - 0.9, 0.06, TD - 0.7);
  pl.sign('酒店', 0, TH + 0.35, tz + (TD - 0.8) / 2 + 0.02, 2.4, 0.62, 'gold', 'navy');
  b.cyl('gold', 0, TH + 0.75, tz, 0.08, 0.9, 8, 0.2);
  pl.feature('sign');
  pl.mark('sign', 0, TH + 0.35, tz + (TD - 0.8) / 2, 2.4, 0.62, 0.1);
  // the porte-cochère: a navy canopy with a gold edge on four columns; the revolving door under it
  const cz = (pf + d / 2) / 2;
  b.box('navy', 0, 1.75, cz, 5.0, 0.16, d / 2 - pf + 0.1);
  b.box('gold', 0, 1.75, d / 2 - 0.02, 5.04, 0.2, 0.05);
  for (const x of [-2.3, 2.3])
    for (const z of [d / 2 - 0.25]) b.cyl('frame', x, 0, z, 0.07, 1.68, 10);
  pl.sign('酒店', 0, 1.75, d / 2 + 0.02, 1.0, 0.16, 'gold', 'navy');
  pl.feature('canopy');
  pl.mark('canopy', 0, 1.75, cz, 5.04, 0.2, d / 2 - pf + 0.1);
  pl.part(
    'revolvingDoor',
    0,
    0,
    pf + 0.45,
    (pb) => {
      pb.cyl('glass', 0, 0.02, 0, 0.42, 1.25, 16);
      for (let k = 0; k < 4; k++) pb.box('frame', 0, 0.65, 0, 0.82, 1.2, 0.03, (k * Math.PI) / 4);
      pb.cyl('gold', 0, 1.27, 0, 0.45, 0.06, 16);
    },
    { kind: 'revolve', phase: 0 },
  );
  pl.feature('revolvingDoor', 'flagpoles2', 'plants2');
  for (const s of [-1, 1]) {
    b.cyl('stone', s * 1.3, 0, pf + 0.3, 0.22, 0.4, 12, 1.1);
    b.sphere('leaf', s * 1.3, 0.55, pf + 0.3, 0.26, 0.24, 0.26, 10);
  }
  return pl.art(TH + 1.7);
}

/* ---------- conv3 — Siêu thị & chợ: the market hall ---------- */

function market(pl: Place, w: number, d: number): ItemArt {
  const { b } = pl;
  const HW = 9.6;
  const HD = 6.4;
  const hz = -d / 2 + HD / 2 + 0.1;
  const hf = hz + HD / 2;
  const H = 2.4;
  b.box('stone', 0, 0.06, hz, HW + 0.1, 0.12, HD + 0.1);
  b.box('wall5', 0, H / 2, hz, HW, H, HD);
  b.box('brand', 0, 0.2, hz, HW + 0.02, 0.3, HD + 0.02);
  for (const u of [-3.6, -2.0, 2.0, 3.6]) glassWall(b, u, 1.15, hf + 0.01, 1.3, 1.4, 2, 2);
  // the glass barrel vault along x, white ribs
  const vault = (key: string, len: number, x: number, grow: number) =>
    b.add(
      key,
      unitCyl(28),
      new Matrix4().compose(
        new Vector3(x, H, hz),
        new Quaternion().setFromAxisAngle(Zaxis, Math.PI / 2),
        new Vector3(1.9 + grow, len, HD / 2 + grow),
      ),
    );
  vault('glass', HW - 0.1, 0, 0);
  for (let x = -HW / 2 + 0.1; x <= HW / 2 - 0.05; x += 1.2) vault('frame', 0.08, x, 0.03);
  b.box('frame', 0, H + 1.92, hz, HW, 0.08, 0.1);
  pl.feature('oneStoreyWide', 'glassVault', 'glassFront');
  // the red portal with the sign 超市 and the glass doors
  b.box('brand', 0, 1.7, hf + 0.25, 3.4, 3.4, 0.5);
  glassWall(b, 0, 0.85, hf + 0.51, 2.2, 1.6, 2, 1);
  b.box('frame', 0, 2.85, hf + 0.51, 3.0, 0.7, 0.03);
  pl.sign('超市', 0, 2.85, hf + 0.54, 2.6, 0.6, 'brand', 'frame');
  pl.feature('sign');
  // the two market wings with striped canopies (they flutter) and the sign 市场
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 1.05);
    const wd = 4.4;
    const wz = -d / 2 + 0.2 + wd / 2;
    b.box('wall3', x, 0.9, wz, 2.1, 1.8, wd);
    b.box('roof3', x, 1.85, wz, 2.3, 0.12, wd + 0.2);
    glassWall(b, x, 0.75, wz + wd / 2 + 0.01, 1.5, 1.1, 2, 1);
    pl.part(
      s < 0 ? 'canopyL' : 'canopyR',
      x,
      1.55,
      wz + wd / 2 + 0.35,
      (pb) => {
        for (let i = 0; i < 6; i++)
          pb.box(i % 2 ? 'awning2' : 'awning', -0.95 + i * 0.38, 0, 0, 0.38, 0.05, 0.7, 0);
      },
      { kind: 'flutter', phase: s },
    );
    if (s < 0) pl.sign('市场', x, 1.6, wz + wd / 2 + 0.75, 1.0, 0.3, 'white', 'leaf');
  }
  pl.feature('stripedCanopies', 'carts', 'stalls2', 'fruit3colours');
  return pl.art(H + 2.1);
}

/* ---------- conv4 — Trà sữa & cà phê: the café pavilion ---------- */

function cafe(pl: Place, w: number, d: number): ItemArt {
  const { b } = pl;
  const R = 2.6;
  const cz = -0.5;
  const H = 2.2;
  b.cyl('wall7', 0, 0, cz, R + 0.1, 0.3, 32);
  b.cyl('glass', 0, 0.3, cz, R, H - 0.3, 32);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    b.box('frame', Math.sin(a) * R, H / 2 + 0.15, cz + Math.cos(a) * R, 0.06, H - 0.3, 0.06, a);
  }
  b.cyl('wall7', 0, H, cz, R + 0.35, 0.28, 32);
  b.cyl('frame', 0, H + 0.28, cz, R + 0.2, 0.05, 32);
  b.box('door', 0, 0.95, cz + R + 0.02, 1.0, 1.3, 0.04);
  pl.feature('pavilion', 'orderWindow');
  // the giant cup of milk tea on the roof: tea, pearls, the domed lid, the straw (it turns slowly)
  pl.part(
    'cup',
    0,
    H + 0.3,
    cz,
    (pb) => {
      pb.cyl('frame', 0, 0, 0, 0.95, 2.0, 24, 1.18);
      pb.cyl('wall2', 0, 0.06, 0, 1.0, 1.5, 24, 1.13);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        pb.sphere('hairBlack', Math.sin(a) * 0.86, 0.22, Math.cos(a) * 0.86, 0.13, 0.13, 0.13, 8);
      }
      pb.cyl('brand', 0, 1.25, 0, 1.13, 0.16, 24);
      pb.sphere('frame', 0, 2.0, 0, 1.12, 0.45, 1.12, 20);
      pb.add(
        'brand',
        unitCyl(10),
        new Matrix4().compose(
          new Vector3(0.25, 2.65, 0),
          new Quaternion().setFromAxisAngle(Zaxis, -0.35),
          new Vector3(0.1, 1.6, 0.1),
        ),
      );
    },
    { kind: 'spin', phase: 0 },
  );
  pl.feature('cupOnRoof', 'straw', 'pearls');
  // two kiosks: 奶茶 (pink, striped awning) and 咖啡 (wood)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 1.45);
    const kd = 4.2;
    const kz = -d / 2 + 0.2 + kd / 2;
    const kf = kz + kd / 2;
    b.box(s < 0 ? 'wall7' : 'wood', x, 1.0, kz, 2.9, 2.0, kd);
    b.box(s < 0 ? 'frame' : 'trunk', x, 2.08, kz, 3.1, 0.16, kd + 0.2);
    b.box('frame', x, 0.95, kf + 0.01, 1.8, 0.9, 0.04);
    b.box('glass', x, 0.95, kf + 0.03, 1.6, 0.75, 0.03);
    b.box(s < 0 ? 'wall5' : 'wood', x, 0.48, kf + 0.25, 1.9, 0.08, 0.5);
    pl.part(
      s < 0 ? 'awningL' : 'awningR',
      x,
      1.6,
      kf + 0.35,
      (pb) => {
        for (let i = 0; i < 6; i++)
          pb.box(
            i % 2 ? 'awning2' : s < 0 ? 'wall7' : 'trunk',
            -1.0 + i * 0.4,
            0,
            0,
            0.4,
            0.05,
            0.7,
          );
      },
      { kind: 'flutter', phase: s * 1.3 },
    );
    pl.sign(
      s < 0 ? '奶茶' : '咖啡',
      x,
      1.85,
      kf + 0.04,
      1.6,
      0.36,
      s < 0 ? 'brand' : 'white',
      s < 0 ? 'frame' : 'trunk',
    );
  }
  pl.feature('signs', 'tables2');
  return pl.art(H + 0.3 + 2.8);
}

/* ---------- conv5 — Đi lại & hỏi đường: the transport hub ---------- */

function transit(pl: Place, w: number, d: number): ItemArt {
  const { b } = pl;
  const HW = 12.0;
  const HD = 4.8;
  const hz = -d / 2 + HD / 2 + 0.1;
  const hf = hz + HD / 2;
  const H = 2.5;
  b.box('stone', 0, 0.06, hz, HW + 0.1, 0.12, HD + 0.1);
  b.box('wall5', 0, H / 2, hz - 0.2, HW, H, HD - 0.4);
  glassWall(b, -3.4, 1.2, hf - 0.18, 4.6, 2.1, 6, 2);
  glassWall(b, 3.4, 1.2, hf - 0.18, 4.6, 2.1, 6, 2);
  glassWall(b, 0, 1.0, hf - 0.18, 1.6, 1.7, 2, 1);
  b.box('navy', 0, H + 0.12, hf - 0.15, HW, 0.36, 0.08);
  pl.sign('公交', 0, H + 0.12, hf - 0.1, 1.2, 0.32, 'white', 'navy');
  pl.feature('terminal', 'sign');
  // V26-76: it faces west — the back and the south end (seen by the camera) are glass between white piers too
  b.push(0, 0, 0, Math.PI);
  glassWall(b, -3.4, 1.2, d / 2 - 0.09, 4.6, 2.1, 6, 2);
  glassWall(b, 3.4, 1.2, d / 2 - 0.09, 4.6, 2.1, 6, 2);
  b.pop();
  for (const sx of [-1, 1]) {
    b.box('glass', sx * (HW / 2 + 0.01), 1.2, hz - 0.2, 0.03, 2.1, HD - 0.8);
    for (let k = -2; k <= 2; k++)
      b.box('frame', sx * (HW / 2 + 0.03), 1.2, hz - 0.2 + k * 0.85, 0.03, 2.1, 0.05);
  }
  pl.feature('backFacade');
  // the gull-wing roof: two slabs rising from the middle to the ends, on tree columns in front
  const ry = H + 0.55;
  const half = w / 2 + 0.1;
  const tilt = 0.16;
  for (const s of [-1, 1]) {
    const cx = (s * half) / 2;
    const cy = ry + Math.sin(tilt) * (half / 2);
    boxZ(b, tex('roof4', 'roof'), cx, cy, hz + 0.9, half + 0.1, 0.16, d - 0.4, s * tilt);
    boxZ(b, 'frame', cx, cy - 0.02, hz + 0.9, half + 0.16, 0.14, d - 0.34, s * tilt);
    // skylights: glass bands across each wing
    for (const u of [0.2, 0.45, 0.7]) {
      const x = s * half * u;
      boxZ(
        b,
        'cyan',
        x,
        ry + Math.sin(tilt) * Math.abs(x) + 0.09,
        hz + 0.9,
        0.5,
        0.02,
        d - 1.2,
        s * tilt,
      );
    }
    boxZ(b, 'cyan', cx, cy - 0.1, d / 2 - 0.2, half + 0.1, 0.1, 0.06, s * tilt);
  }
  for (const x of [-5.4, -2.0, 2.0, 5.4]) {
    const z = d / 2 - 0.6;
    const topY = ry + Math.sin(tilt) * Math.abs(x) - 0.08;
    b.cyl('frame', x, 0, z, 0.1, topY * 0.6, 10);
    for (const [dx, dz] of [
      [-0.5, 0],
      [0.5, 0],
      [0, -0.5],
    ] as const) {
      const from = new Vector3(x, topY * 0.6, z);
      const to = new Vector3(x + dx, topY, z + dz);
      const dir = to.clone().sub(from);
      b.add(
        'frame',
        unitCyl(8),
        new Matrix4().compose(
          from.clone().add(to).multiplyScalar(0.5),
          new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize()),
          new Vector3(0.05, dir.length(), 0.05),
        ),
      );
    }
  }
  pl.feature('waveRoof');
  // the crest above the roof's middle at the front: the big clock, the sign 交通中心 under it
  const cz = d / 2 - 0.15;
  b.box('navy', 0, ry + 0.75, cz, 2.6, 1.9, 0.16);
  b.box('gold', 0, ry + 1.72, cz, 2.7, 0.06, 0.2);
  clock(b, 0, ry + 1.05, cz + 0.08, 0.55);
  pl.sign('交通中心', 0, ry + 0.2, cz + 0.09, 2.2, 0.4, 'white', 'navy');
  pl.mark('clock', 0, ry + 1.05, cz + 0.08, 1.1, 1.1, 0.1);
  pl.mark('sign', 0, ry + 0.2, cz + 0.09, 2.2, 0.4, 0.1);
  pl.mark('busSign', 0, H + 0.12, hf - 0.1, 1.2, 0.32, 0.1);
  pl.mark('waveRoof', 0, ry + 0.4, hz + 0.9, w, 1.0, d - 0.4);
  pl.mark('glassFront', 0, 1.2, hf - 0.18, HW, 2.1, 0.2);
  pl.feature(
    'clock',
    'metroStairs',
    'railings',
    'metroSign',
    'shelter',
    'shelterBench',
    'taxi',
    'taxiRoofLight',
    'signpost3',
  );
  return pl.art(ry + Math.sin(tilt) * half + 0.4);
}

/* ---------- conv7 — Ngân hàng & bưu điện: the bank and the post office ---------- */

function bankPost(pl: Place, d: number, rng: () => number): ItemArt {
  const { b } = pl;
  // the bank (east): a podium with steps, six columns, the entablature with 银行, the pediment with a gold coin
  const bx = 3.05;
  const bw = 7.0;
  const bd = 5.4;
  const bz = -d / 2 + bd / 2 + 0.1;
  const bf = bz + bd / 2;
  const pod = 0.5;
  const H = 3.4;
  b.box('stone', bx, pod / 2, bz + 0.6, bw + 0.3, pod, bd + 1.2);
  for (let i = 0; i < 3; i++)
    b.box(
      'stone',
      bx,
      (pod * (3 - i)) / 6,
      bf + 1.35 + i * 0.25,
      bw - 0.6 - i * 0.2,
      (pod * (3 - i)) / 3,
      0.26,
    );
  b.box('stone', bx, pod + H / 2, bz, bw, H, bd);
  b.box('door', bx, pod + 0.95, bf + 0.02, 1.3, 1.9, 0.04);
  b.box('goldDeep', bx, pod + 0.95, bf + 0.04, 1.1, 1.75, 0.02);
  for (const u of [bx - 2.2, bx + 2.2]) {
    b.box('frame', u, pod + 1.4, bf + 0.02, 0.9, 1.9, 0.04);
    b.box('glass', u, pod + 1.4, bf + 0.04, 0.72, 1.72, 0.03);
  }
  for (const z of [bz - 1.6, bz, bz + 1.6])
    windowAt(b, 'right', z, pod + 1.6, bx + bw / 2, rng, null, false);
  const colZ = bf + 0.8;
  columns(
    b,
    'frame',
    [-2.9, -1.75, -0.6, 0.6, 1.75, 2.9].map((u) => bx + u),
    colZ,
    pod,
    H - 0.1,
    0.17,
  );
  pl.feature('columns4', 'columns6', 'steps');
  const ey = pod + H + 0.25;
  b.box('stone', bx, ey, (bf + colZ) / 2 + 0.2, bw + 0.3, 0.5, colZ - bf + 0.9);
  b.box('navy', bx, ey, colZ + 0.42, 4.2, 0.4, 0.04);
  pl.sign('银行', bx, ey, colZ + 0.45, 3.0, 0.36, 'gold', 'navy');
  const py = ey + 0.25;
  b.tri(
    'stone',
    new Vector3(bx - bw / 2 - 0.15, py, colZ + 0.4),
    new Vector3(bx + bw / 2 + 0.15, py, colZ + 0.4),
    new Vector3(bx, py + 1.2, colZ + 0.4),
  );
  b.box(tex('roof5', 'roof'), bx, py + 0.3, bz + 0.6, bw + 0.3, 0.6, bd + 1.0);
  cylZ(b, 'gold', bx, py + 0.45, colZ + 0.43, 0.32, 0.04, 24);
  cylZ(b, 'goldDeep', bx, py + 0.45, colZ + 0.46, 0.2, 0.02, 24);
  pl.feature('pediment', 'bankSign', 'atm');
  pl.mark('bankSign', bx, ey, colZ + 0.45, 4.2, 0.4, 0.1);
  pl.mark('columns6', bx, pod + H / 2, colZ, 5.8, H, 0.4);
  pl.mark('pediment', bx, py + 0.6, colZ + 0.4, bw + 0.3, 1.2, 0.2);
  // the post office (west): two ochre storeys, arched windows, the green sign 邮局, a clock tower over its door
  const px = -3.6;
  const pw = 6.0;
  const pd = 5.2;
  const pz = -d / 2 + pd / 2 + 0.1;
  const pf = pz + pd / 2;
  const PH = 3.0;
  b.box('stone', px, 0.08, pz, pw + 0.1, 0.16, pd + 0.1);
  b.box('wall3', px, PH / 2, pz, pw, PH, pd);
  b.box('leaf', px, 1.5, pf + 0.02, pw + 0.02, 0.1, 0.05);
  for (const u of [-2.2, -1.1, 1.1, 2.2])
    for (const y of [0.85, 2.15]) {
      windowAt(b, 'front', px + u, y, pf, rng, null, false);
      cylZ(b, 'frame', px + u, y + 0.3, pf + 0.02, 0.26, 0.04, 16);
      cylZ(b, 'glass', px + u, y + 0.3, pf + 0.04, 0.2, 0.02, 16);
    }
  b.box(tex('roof4', 'roof'), px, PH + 0.1, pz, pw + 0.2, 0.2, pd + 0.2);
  b.box('leaf', px, 2.6, pf + 0.06, 2.0, 0.42, 0.05);
  pl.sign('邮局', px, 2.6, pf + 0.09, 1.8, 0.38, 'white', 'leaf');
  // the clock tower
  b.box('wall3', px, (PH + 5.4) / 2, pz + 1.2, 1.5, 5.4 - PH, 1.5);
  clock(b, px, 4.55, pz + 1.97, 0.5);
  b.cone('leaf', px, 5.4, pz + 1.2, 1.15, 1.1, 4, Math.PI / 4);
  b.cyl('gold', px, 6.5, pz + 1.2, 0.04, 0.5, 6);
  b.box('door', px, 0.75, pf + 0.03, 1.0, 1.4, 0.03);
  tilted(b, 'leaf', px, 1.62, pf + 0.35, 1.5, 0.05, 0.75, 0.3);
  pl.feature('postOffice', 'postSign', 'clockTower', 'mailbox');
  pl.mark('postSign', px, 2.6, pf + 0.09, 2.0, 0.42, 0.1);
  pl.mark('clockTower', px, 3.4, pz + 1.2, 1.5, 6.8, 1.5);
  // V26-76: it faces north — the back (seen by the camera) gets windows, a service door and a gold band; the post
  // office's west side its windows
  const zb = -d / 2 + 0.1;
  backWindows(b, rng, [bx - 2.4, bx - 0.8, bx + 0.8, bx + 2.4], [pod + 1.1, pod + 2.45], zb);
  b.box('gold', bx, pod + H - 0.25, zb - 0.02, bw + 0.02, 0.12, 0.05);
  backWindows(b, rng, [px - 2.2, px - 1.1, px + 1.1, px + 2.2], [0.85, 2.15], zb);
  b.box('leaf', px, 1.5, zb - 0.03, pw + 0.02, 0.1, 0.05);
  b.box('door', px + 0.2, 0.7, zb - 0.02, 1.4, 1.3, 0.03);
  b.box('leaf', px + 0.2, 1.45, zb - 0.25, 1.8, 0.06, 0.5);
  b.push(px, 0, pz);
  for (const u of [-1.6, -0.5, 0.6, 1.7])
    for (const y of [0.85, 2.15]) windowAt(b, 'left', u, y, pw / 2, rng, null, false);
  b.pop();
  pl.feature('backFacade');
  return pl.art(6.9);
}

/* ---------- lucky — Cửa hàng số may mắn: the lucky number shop on its own block (V26-74) ---------- */

/**
 * The lucky number shop in the item's frame (footprint `w` × `d`, front = +z on the sidewalk): two red storeys with
 * gold bands and pilasters, a glass shop front under a red awning, a gold-framed door, two red lanterns, the lit marquee
 * 幸运数字 across the upper floor, a gold cornice, two giant gold coins on the roof's front corners and, on a gold
 * stand, a big lottery drum — gold rings round coloured balls — that turns slowly (never under reduced motion).
 */
function luckyShop(pl: Place, w: number, d: number): ItemArt {
  const { b } = pl;
  const fz = d / 2;
  const H = 3.4;
  b.box('stone', 0, 0.08, 0, w + 0.1, 0.16, d + 0.1);
  b.box('brand', 0, 0.16 + (H - 0.16) / 2, 0, w, H - 0.16, d);
  for (const y of [1.55, H - 0.06]) b.box('gold', 0, y, 0, w + 0.06, 0.12, d + 0.06);
  for (const sx of [-1, 1]) b.box('gold', (sx * w) / 2, H / 2, fz, 0.16, H, 0.16);
  for (const sx of [-1, 1]) b.box('gold', (sx * w) / 2, H / 2, -fz, 0.16, H, 0.16);
  // the shop front: glass with gold mullions either side of the door, a warm light inside, a red striped awning
  for (const sx of [-1, 1]) {
    const x = sx * (w / 4 + 0.35);
    glassWall(b, x, 0.82, fz + 0.01, w / 2 - 1.3, 1.1, 3, 1, 'gold');
    b.box('flat:lamp', x, 1.25, fz - 0.02, w / 2 - 1.4, 0.06, 0.01);
  }
  b.box('gold', 0, 0.86, fz + 0.015, 1.2, 1.45, 0.04);
  b.box('door', 0, 0.82, fz + 0.03, 1.0, 1.35, 0.03);
  b.box('glass', 0, 0.9, fz + 0.045, 0.8, 1.1, 0.02);
  for (let i = 0; i < 8; i++)
    tilted(
      b,
      i % 2 ? 'awning2' : 'awning',
      -w / 2 + 0.3 + (i + 0.5) * ((w - 0.6) / 8),
      1.42,
      fz + 0.32,
      (w - 0.6) / 8,
      0.04,
      0.7,
      0.42,
    );
  pl.feature('redWalls', 'goldRoof', 'awning');
  // V26-76: it faces north — the back and the west side (seen by the camera) get windows and a back door
  const lrng = () => 0.5;
  backWindows(b, lrng, [-1.9, -0.7, 0.7, 1.9], [2.45], -fz);
  backWindows(b, lrng, [-1.9, 1.9], [0.95], -fz);
  b.push(0, 0, 0, Math.PI);
  b.box('door', 0, 0.75, fz + 0.03, 1.0, 1.3, 0.03);
  b.box('gold', 0, 1.47, fz + 0.04, 1.2, 0.1, 0.05);
  b.pop();
  for (const u of [-1.0, 1.0])
    for (const y of [0.95, 2.45]) windowAt(b, 'left', u, y, w / 2, lrng, null, false);
  pl.feature('backFacade');
  // two red lanterns at the front corners (they sway)
  for (const sx of [-1, 1])
    pl.part(
      sx < 0 ? 'lanternL' : 'lanternR',
      sx * (w / 2 - 0.3),
      1.55,
      fz + 0.32,
      (pb) => {
        pb.box('post', 0, -0.08, 0, 0.03, 0.16, 0.03);
        pb.cyl('gold', 0, -0.24, 0, 0.08, 0.06, 10);
        pb.sphere('brand', 0, -0.44, 0, 0.2, 0.22, 0.2, 12);
        pb.cyl('gold', 0, -0.7, 0, 0.07, 0.05, 10);
      },
      { kind: 'swing', phase: sx },
    );
  pl.feature('lanterns');
  // the marquee 幸运数字 across the upper floor, ringed with bulbs
  const my = 2.5;
  b.box('gold', 0, my, fz + 0.06, w - 0.4, 1.15, 0.08);
  b.box('post', 0, my, fz + 0.1, w - 0.6, 0.95, 0.04);
  pl.sign('幸运数字', 0, my, fz + 0.13, w - 0.9, 0.82, 'gold', 'post');
  for (let i = 0; i < 14; i++) {
    const x = -w / 2 + 0.3 + (i / 13) * (w - 0.6);
    for (const y of [my + 0.55, my - 0.55])
      b.sphere('flat:lamp', x, y, fz + 0.12, 0.045, 0.045, 0.045, 6);
  }
  pl.feature('signboard', 'sign');
  // the gold cornice, the roof, two giant coins on the front corners (a square hole each)
  b.box('gold', 0, H + 0.1, 0, w + 0.3, 0.2, d + 0.3);
  b.box('roof5', 0, H + 0.21, 0, w, 0.04, d);
  for (const sx of [-1, 1]) {
    const x = sx * (w / 2 - 0.55);
    b.box('gold', x, H + 0.3, fz - 0.4, 0.5, 0.2, 0.3);
    cylZ(b, 'gold', x, H + 0.95, fz - 0.4, 0.55, 0.12, 28);
    cylZ(b, 'goldDeep', x, H + 0.95, fz - 0.33, 0.42, 0.02, 28);
    b.box('brand', x, H + 0.95, fz - 0.31, 0.2, 0.2, 0.02);
  }
  pl.feature('coins');
  // the lottery drum on its stand: gold posts, an axle, the turning drum of rings and balls
  const dy = H + 1.75;
  for (const sx of [-1, 1]) b.box('gold', sx * 1.25, H + 0.95, -0.3, 0.12, 1.5, 0.12);
  b.box('gold', 0, H + 0.24, -0.3, 2.7, 0.1, 0.5);
  cylX(b, 'gold', 0, dy, -0.3, 0.06, 2.5, 10);
  const colours: PaletteKey[] = [
    'brand',
    'flower2',
    'cyan',
    'flower1',
    'leaf2',
    'flower3',
    'wall5',
    'primary',
  ];
  pl.part(
    'drum',
    0,
    dy,
    -0.3,
    (pb) => {
      const R = 1.05;
      for (let k = 0; k < 6; k++) {
        const ring = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), (k * Math.PI) / 6);
        for (let j = 0; j < 24; j++) {
          const a = (j / 24) * Math.PI * 2;
          const p = new Vector3(Math.cos(a) * R, Math.sin(a) * R, 0).applyQuaternion(ring);
          const t = new Vector3(-Math.sin(a), Math.cos(a), 0).applyQuaternion(ring);
          pb.add(
            'gold',
            unitCyl(5),
            new Matrix4().compose(
              p,
              new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), t),
              new Vector3(0.025, (2 * Math.PI * R) / 24 + 0.01, 0.025),
            ),
          );
        }
      }
      // the balls inside, in a heap at the bottom and some flying
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 26; i++) {
        const a = rnd() * Math.PI * 2;
        const r = 0.25 + rnd() * 0.6;
        const y = i < 18 ? -0.55 + rnd() * 0.35 : -0.2 + rnd() * 0.8;
        pb.sphere(
          colours[i % colours.length] ?? 'brand',
          Math.cos(a) * r,
          y,
          Math.sin(a) * r * 0.9,
          0.13,
          0.13,
          0.13,
          8,
        );
      }
      pb.sphere('gold', 0, 0, 0, 0.1, 0.1, 0.1, 8);
    },
    { kind: 'spin', phase: 0 },
  );
  pl.feature('drum');
  return pl.art(dy + 1.2);
}

/** The landmark builders of the topic buildings (conv6, the hospital, is `buildHospital` in city-civic). */
export function buildLandmark(
  id: ItemId,
  b: Builder,
  w: number,
  d: number,
  rng: () => number,
  ctx: PlaceContext,
): ItemArt | null {
  const pl = new Place(b, ctx);
  switch (id) {
    case 'conv1':
      return restaurant(pl, w, d, rng);
    case 'conv2':
      return hotel(pl, w, d);
    case 'conv3':
      return market(pl, w, d);
    case 'conv4':
      return cafe(pl, w, d);
    case 'conv5':
      return transit(pl, w, d);
    case 'conv7':
      return bankPost(pl, d, rng);
    case 'lucky':
      return luckyShop(pl, w, d);
    default:
      return null;
  }
}

/* ---------- the forecourts (laid out by CIVIC_LAYOUTS) ---------- */

const G = GROUND;

/** The paved axis from a landmark's door to the street and lawns under the pines beside the building. */
function forecourtBase(b: Builder, l: CivicLayout, id: keyof typeof SOUTH_PLANS): number {
  // the forecourt is drawn from the layout's south-facing copy (`eachLayoutSteps` turns it): the south-facing plan
  const p = SOUTH_PLANS[id];
  const front = p.z + p.d / 2;
  pad(b, tex('cobble2', 'paving'), p.x, (front + l.r.z1) / 2, 2.4, l.r.z1 - front, 0.0006);
  const z0 = l.r.z0;
  pad(b, tex('grass', 'grass'), l.r.x0 + 0.6, (z0 + front) / 2, 1.1, front - z0 - 0.4, 0, 0.4);
  pad(b, tex('grass', 'grass'), l.r.x1 - 0.6, (z0 + front) / 2, 1.1, front - z0 - 0.4, 0, 0.4);
  return front;
}

/** Lawns over both halves of a forecourt, off the axis and a walk along the building's front. */
function lawns(b: Builder, l: CivicLayout, front: number): void {
  const cx = (l.r.x0 + l.r.x1) / 2;
  const z0 = front + 1.6;
  const z1 = l.r.z1 - 1.3;
  for (const s of [-1, 1]) {
    const xa = cx + s * 1.9;
    const xb = s < 0 ? l.r.x0 + 1.4 : l.r.x1 - 1.4;
    pad(
      b,
      tex('grass', 'grass'),
      (xa + xb) / 2,
      (z0 + z1) / 2,
      Math.abs(xb - xa),
      z1 - z0,
      0.0004,
      0.4,
    );
  }
}

function parasolTable(
  b: Builder,
  x: number,
  z: number,
  r: number,
  top: PaletteKey,
  i: number,
): void {
  b.cyl('wood', x, G, z, 0.05, 0.5, 8);
  b.cyl('wood', x, G + 0.5, z, r * 0.62, 0.05, 16);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + i;
    b.cyl('wood', x + Math.cos(a) * r * 0.85, G, z + Math.sin(a) * r * 0.85, 0.11, 0.3, 10);
  }
  b.cyl('post', x, G + 0.5, z, 0.025, 0.95, 6);
  b.cone(top, x, G + 1.35, z, r + 0.1, 0.32, 12);
}

function restaurantCourt(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  forecourtBase(b, l, 'conv1');
  // V26-84: a terrace in the new Chinese style — round wooden tables under red oil-paper umbrellas with gold tips and
  // ribs, stone lanterns for bollards, bamboo in dark square planters
  for (const [i, t] of discOf(l, 'table').entries()) {
    b.cyl('timber', t.x, G, t.z, 0.06, 0.5, 8);
    b.cyl('wood', t.x, G + 0.5, t.z, t.r * 0.62, 0.05, 20);
    b.cyl('brand', t.x, G + 0.548, t.z, t.r * 0.3, 0.012, 16);
    for (let k = 0; k < 4; k++) {
      const a2 = (k / 4) * Math.PI * 2 + i;
      b.cyl(
        'timber',
        t.x + Math.cos(a2) * t.r * 0.85,
        G,
        t.z + Math.sin(a2) * t.r * 0.85,
        0.12,
        0.3,
        10,
      );
      b.cyl(
        'brand',
        t.x + Math.cos(a2) * t.r * 0.85,
        G + 0.3,
        t.z + Math.sin(a2) * t.r * 0.85,
        0.12,
        0.02,
        10,
      );
    }
    b.cyl('timber', t.x, G + 0.5, t.z, 0.025, 1.05, 6);
    b.cone(i % 2 ? 'awning' : 'brand', t.x, G + 1.42, t.z, t.r + 0.18, 0.36, 16);
    for (let k = 0; k < 8; k++) {
      const a2 = (k / 8) * Math.PI * 2;
      b.box(
        'gold',
        t.x + Math.cos(a2) * (t.r + 0.1),
        G + 1.44,
        t.z + Math.sin(a2) * (t.r + 0.1),
        0.05,
        0.03,
        0.05,
      );
    }
    b.sphere('gold', t.x, G + 1.8, t.z, 0.06, 0.06, 0.06, 8);
  }
  b.push(0, G, 0);
  for (const p of discOf(l, 'bollard')) stoneLantern(b, p.x, p.z, 0.62);
  b.pop();
  const brng = seeded(8411);
  for (const s2 of boxOf(l, 'planterTree')) {
    b.box('timber', s2.x, G + 0.25, s2.z, 0.8, 0.5, 0.8);
    b.box('gold', s2.x, G + 0.49, s2.z, 0.84, 0.03, 0.84);
    b.box('trunk', s2.x, G + 0.51, s2.z, 0.7, 0.02, 0.7);
    b.push(s2.x, G + 0.5, s2.z);
    bambooGrove(b, brng, 0.45, 2.2, 8);
    b.pop();
  }
  for (const m of boxOf(l, 'menu')) {
    for (const s of [-1, 1]) b.box('timber', m.x + s * 0.25, G + 0.5, m.z, 0.05, 1.0, 0.05);
    b.box('gold', m.x, G + 0.85, m.z + 0.02, 0.66, 0.61, 0.02);
    b.box('brand', m.x, G + 0.85, m.z + 0.03, 0.6, 0.55, 0.03);
    for (let k = 0; k < 4; k++)
      b.box('frame', m.x, G + 1.0 - k * 0.1, m.z + 0.05, 0.42, 0.02, 0.01);
    sign(ctx, 'MENU', m.x, G + 1.2, m.z + 0.05, 0.4, 0.1, 'gold', 'brand');
  }
}

function hotelCourt(b: Builder, l: CivicLayout): void {
  lawns(b, l, forecourtBase(b, l, 'conv2'));
  for (const f of discOf(l, 'fountain')) {
    b.disc('roof5', f.x, G + 0.002, f.z, f.r + 1.5, 40);
    b.disc('stone', f.x, G + 0.003, f.z, f.r + 0.3, 40);
    fountain(b, f.x, f.z, f.r);
  }
  const colours: PaletteKey[] = ['primary', 'gold', 'brand'];
  discOf(l, 'flag').forEach((f, i) => {
    b.cyl('frame', f.x, G, f.z, 0.035, 3.2, 8);
    b.box(colours[i % 3] ?? 'gold', f.x + 0.3, G + 2.85, f.z, 0.6, 0.4, 0.02);
  });
  for (const c of boxOf(l, 'car')) car(b, c.x, c.z, c.w, c.d, 'post');
  for (const p of boxOf(l, 'pool')) {
    b.box('wall6', p.x, G + 0.08, p.z, p.w, 0.16, p.d);
    b.box('water', p.x, G + 0.165, p.z, p.w - 0.3, 0.01, p.d - 0.3);
    for (const s of [-1, 1])
      b.box(
        'frame',
        p.x + p.w / 2 - 0.35,
        G + 0.4,
        p.z - p.d / 2 + 0.6 + s * 0.12,
        0.03,
        0.5,
        0.03,
      );
  }
}

function marketCourt(b: Builder, l: CivicLayout): void {
  forecourtBase(b, l, 'conv3');
  const fruit: PaletteKey[] = ['flower3', 'brand', 'leaf', 'flower2'];
  boxOf(l, 'stall').forEach((s, i) => {
    b.push(s.x, G, s.z);
    for (const u of [-s.w / 2 + 0.08, s.w / 2 - 0.08])
      for (const v of [-s.d / 2 + 0.08, s.d / 2 - 0.08]) b.cyl('wood', u, 0, v, 0.04, 1.55, 6);
    b.box('wood', 0, 0.42, 0.1, s.w - 0.1, 0.84, s.d - 0.5);
    for (let k = 0; k < 6; k++)
      b.box(
        k % 2 ? 'awning2' : i % 2 ? 'awning' : 'leaf',
        -s.w / 2 + (k + 0.5) * (s.w / 6),
        1.6,
        0,
        s.w / 6,
        0.06,
        s.d + 0.2,
      );
    for (let k = 0; k < 3; k++) {
      const key = fruit[(i + k) % fruit.length] ?? 'flower3';
      b.box('wood', -0.65 + k * 0.65, 0.9, 0.3, 0.55, 0.12, 0.45);
      for (let n = 0; n < 4; n++)
        b.sphere(
          key,
          -0.8 + k * 0.65 + (n % 2) * 0.28,
          1.02,
          0.2 + Math.floor(n / 2) * 0.2,
          0.1,
          0.1,
          0.1,
          6,
        );
    }
    b.pop();
  });
  for (const c of boxOf(l, 'carts'))
    for (let k = 0; k < 3; k++) {
      const x = c.x - 0.4 + k * 0.4;
      b.box('stone', x, G + 0.45, c.z, 0.3, 0.32, 0.45);
      b.box('brand', x, G + 0.7, c.z - 0.24, 0.3, 0.04, 0.04);
      b.cyl('post', x - 0.1, G, c.z + 0.15, 0.05, 0.1, 6);
      b.cyl('post', x + 0.1, G, c.z + 0.15, 0.05, 0.1, 6);
    }
}

function cafeCourt(b: Builder, l: CivicLayout): void {
  forecourtBase(b, l, 'conv4');
  discOf(l, 'table').forEach((t, i) => parasolTable(b, t.x, t.z, t.r, i % 2 ? 'cyan' : 'wall7', i));
  for (const k of boxOf(l, 'bikes')) {
    b.box('frame', k.x, G + 0.35, k.z, k.w, 0.04, 0.04);
    for (let i = 0; i < 3; i++) {
      const x = k.x - 0.7 + i * 0.7;
      for (const s of [-1, 1]) cylX(b, 'post', x, G + 0.25, k.z + s * 0.3, 0.22, 0.03, 16);
      b.box(i === 1 ? 'cyan' : 'brand', x, G + 0.38, k.z, 0.04, 0.05, 0.6);
      b.box('post', x, G + 0.55, k.z - 0.2, 0.25, 0.03, 0.04);
    }
  }
}

function transitCourt(b: Builder, l: CivicLayout, ctx: CivicContext): void {
  const front = forecourtBase(b, l, 'conv5');
  const p = SOUTH_PLANS.conv5;
  pad(b, 'roof5', p.x - 4.6, front + 3.1, 3.8, 4.4, 0.0005, 0);
  for (const bus of boxOf(l, 'bus')) {
    b.push(bus.x, G, bus.z);
    b.box('roof4', 0, 0.62, 0, bus.w, 1.0, bus.d);
    b.box('glass', 0, 0.82, bus.d / 2 + 0.005, bus.w - 0.3, 0.36, 0.01);
    b.box('glass', bus.w / 2 + 0.005, 0.78, 0, 0.01, 0.5, bus.d - 0.2);
    b.box('frame', 0, 1.14, 0, bus.w - 0.2, 0.05, bus.d - 0.2);
    b.box('flower2', 0, 0.38, bus.d / 2 + 0.006, bus.w, 0.08, 0.01);
    wheels(b, 0, 0, bus.w * 0.33, bus.d / 2 - 0.04, 0.15, 'x');
    b.pop();
  }
  for (const s of boxOf(l, 'shelter')) {
    for (const u of [-s.w / 2 + 0.06, s.w / 2 - 0.06])
      b.cyl('post', s.x + u, G, s.z - 0.2, 0.035, 1.45, 8);
    b.box('primary', s.x, G + 1.48, s.z, s.w + 0.2, 0.08, s.d + 0.2);
    b.box('glass', s.x, G + 0.8, s.z - s.d / 2 + 0.05, s.w - 0.1, 1.1, 0.03);
    b.box('wood', s.x, G + 0.42, s.z - 0.1, s.w - 0.5, 0.06, 0.3);
  }
  for (const t of boxOf(l, 'taxi')) {
    car(b, t.x, t.z, t.w, t.d, 'flower2');
    b.box('frame', t.x, G + 0.7, t.z - 0.08, 0.3, 0.08, 0.14);
    sign(ctx, 'TAXI', t.x, G + 0.7, t.z - 0.005, 0.26, 0.06, 'post', 'frame');
  }
  for (const m of boxOf(l, 'metro')) {
    // the stair going down, its railings and glass canopy, the pylon with 地铁
    b.box('post', m.x, G + 0.01, m.z, m.w - 0.4, 0.02, m.d - 0.2);
    for (let k = 0; k < 6; k++)
      b.box('stone', m.x, G + 0.015, m.z - m.d / 2 + 0.3 + k * 0.22, m.w - 0.5, 0.02, 0.05);
    for (const s of [-1, 1]) {
      b.box('stone', m.x + s * (m.w / 2 - 0.1), G + 0.25, m.z, 0.2, 0.5, m.d);
      b.box('frame', m.x + s * (m.w / 2 - 0.1), G + 0.85, m.z, 0.04, 0.04, m.d);
      b.box('glass', m.x + s * (m.w / 2 - 0.1), G + 1.2, m.z - 0.1, 0.03, 0.7, m.d - 0.2);
    }
    b.box('glass', m.x, G + 1.58, m.z - 0.1, m.w, 0.04, m.d - 0.1);
    b.box('navy', m.x + m.w / 2 + 0.25, G + 1.2, m.z + m.d / 2 - 0.2, 0.3, 2.4, 0.3);
    sign(
      ctx,
      '地铁',
      m.x + m.w / 2 + 0.25,
      G + 2.05,
      m.z + m.d / 2 - 0.04,
      0.28,
      0.6,
      'white',
      'navy',
      0,
      ctx.hanFont ?? ctx.font,
    );
  }
  for (const s of discOf(l, 'signpost')) {
    b.cyl('post', s.x, G, s.z, 0.05, 2.2, 8);
    const boards: [number, PaletteKey, number][] = [
      [1.95, 'cyan', 1],
      [1.7, 'gold', -1],
      [1.45, 'awning', 1],
    ];
    for (const [y, c, dir] of boards) {
      b.box(c, s.x + dir * 0.3, G + y, s.z, 0.6, 0.18, 0.04);
      b.cone(
        c,
        s.x + dir * 0.66,
        G + y - 0.09,
        s.z,
        0.09,
        0.18,
        4,
        dir > 0 ? -Math.PI / 2 : Math.PI / 2,
      );
    }
  }
}

function bankCourt(b: Builder, l: CivicLayout): void {
  lawns(b, l, forecourtBase(b, l, 'conv7'));
  for (const a of boxOf(l, 'atm')) {
    b.box('navy', a.x, G + 0.85, a.z, a.w, 1.7, a.d);
    b.box('flat:cyan', a.x, G + 1.15, a.z + a.d / 2 + 0.005, a.w * 0.6, 0.4, 0.01);
    b.box('post', a.x, G + 0.8, a.z + a.d / 2 + 0.06, a.w * 0.6, 0.06, 0.15);
    b.box('gold', a.x, G + 1.6, a.z + a.d / 2 + 0.005, a.w, 0.12, 0.01);
  }
  for (const m of discOf(l, 'mailbox')) {
    b.cyl('leaf', m.x, G, m.z, m.r, 0.95, 14);
    b.sphere('leaf', m.x, G + 0.95, m.z, m.r, m.r * 0.6, m.r, 12);
    b.box('post', m.x, G + 0.7, m.z + m.r, 0.18, 0.04, 0.02);
  }
  for (const v of boxOf(l, 'van')) {
    car(b, v.x, v.z, v.w, v.d, 'leaf');
    b.box('flower2', v.x, G + 0.42, v.z, v.w + 0.012, 0.08, v.d * 0.9);
  }
  for (const c of discOf(l, 'clockpost')) {
    b.cyl('post', c.x, G, c.z, 0.07, 2.4, 10);
    b.box('post', c.x, G + 2.5, c.z, 0.62, 0.62, 0.3);
    clock(b, c.x, G + 2.5, c.z + 0.15, 0.25);
  }
  for (const f of discOf(l, 'flag')) {
    b.push(f.x, G, f.z);
    flagpole(b, 0, 0, 3.4);
    b.pop();
  }
}

/** Draws the forecourts of the six topic landmarks into the context's group; the meshes are treated like the town. */
/** The forecourts of the topic landmarks, one per step (V26-99 P1-2). */
export function buildTopicCourtsSteps(ctx: CivicContext): Generator<void, { meshes: Mesh[] }> {
  return eachLayoutSteps(ctx, (b, l, c2) => {
    switch (l.kind) {
      case 'restaurant':
        restaurantCourt(b, l, c2);
        break;
      case 'hotel':
        hotelCourt(b, l);
        break;
      case 'market':
        marketCourt(b, l);
        break;
      case 'cafe':
        cafeCourt(b, l);
        break;
      case 'transit':
        transitCourt(b, l, c2);
        break;
      case 'bank':
        bankCourt(b, l);
        break;
      default:
        break;
    }
  });
}
