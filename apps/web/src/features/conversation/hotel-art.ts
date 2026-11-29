/**
 * 022 V26-61 — the hotel lobby of topic 2's story in 3D (spec §7 "Nơi chốn 3D của chủ đề" #2): marble floor with a red
 * runner from the glass door to the desk, the long reception desk with the "前台" sign, two lift doors with lit
 * indicators, a guests' table (two settees, a round table) with guests waiting to check in, a luggage trolley, a chandelier and plants; outside, the
 * sidewalk with the entrance canopy, potted plants and street lamps. The plan is `room-hotel.ts`; no model files (NFR-11).
 */
import {
  type DrawableFigure,
  HOTEL_BOX,
  HOTEL_DESK,
  HOTEL_DOOR,
  HOTEL_LIFTS,
  HOTEL_PLANTS,
  HOTEL_SETTEES,
  HOTEL_TABLE,
  HOTEL_TROLLEY,
  type HotelCharacter,
  SUITE_ARMCHAIR,
  SUITE_BED,
  SUITE_BOX,
  SUITE_DESK,
  SUITE_DOOR,
  SUITE_NIGHTSTANDS,
  SUITE_PHONE,
  SUITE_RACK,
  SUITE_WARDROBE,
  seeded,
} from '@sat/shared';
import {
  CanvasTexture,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from 'three';
import { Builder, bench, lamp, planter } from '../village/city-art';

export const HOTEL_WALL_H = 2.8;

function figure(
  base: 'male' | 'female',
  skin: DrawableFigure['skin'],
  hair: DrawableFigure['hair'],
  hairColor: DrawableFigure['hairColor'],
  top: DrawableFigure['top'],
  bottom: DrawableFigure['bottom'],
  shoes: DrawableFigure['shoes'],
  accessory: DrawableFigure['accessory'] = 'none',
): DrawableFigure {
  return {
    base,
    skin,
    hair,
    hairColor,
    hat: 'none',
    top,
    bottom,
    outfit: 'none',
    topColor: 'white',
    bottomColor: 'black',
    outfitColor: 'red',
    accessory,
    shoes,
  };
}

/** §7 "Nhân vật của câu chuyện" #2: the receptionist in uniform with a scarf, a bellboy, a guest on the sofa. */
export const HOTEL_FIGURES: Readonly<Record<Exclude<HotelCharacter, 'you'>, DrawableFigure>> = {
  reception: figure('female', 'light', 'bun', 'black', 'vest', 'skirt', 'leather'),
  bellboy: figure('male', 'tan', 'side', 'black', 'jacket', 'pants', 'leather'),
  guest1: figure('female', 'light', 'long', 'brown', 'hoodie', 'pants', 'sneakers'),
  housekeeper: figure('female', 'rosy', 'bob', 'black', 'shirt', 'skirt', 'sneakers'),
  // the callers of stages 3 – 4 are not drawn (PlaceArt.hidden); a figure is still required by the type
  receptionPhone: figure('female', 'light', 'bun', 'black', 'vest', 'skirt', 'leather'),
  roomService: figure('male', 'light', 'side', 'black', 'shirt', 'pants', 'leather'),
};

function pot(b: Builder, x: number, z: number, s: number): void {
  b.cyl('stone', x, 0, z, 0.3 * s, 0.5 * s, 14, 1.15);
  b.sphere('leaf', x, 0.85 * s, z, 0.45 * s);
  b.sphere('leaf2', x + 0.18 * s, 1.15 * s, z + 0.08, 0.32 * s);
  b.sphere('leaf', x - 0.15 * s, 1.3 * s, z - 0.05, 0.26 * s);
}

/** The lobby, all static parts. */
export function buildLobby(b: Builder): void {
  const { x0, x1, z0, z1 } = HOTEL_BOX;
  const w = x1 - x0;
  const d = z1 - z0;
  const H = HOTEL_WALL_H;
  // marble floor, the red runner from the door to the desk, a rug under the sofa corner
  b.box('frame@tiles', 0, -0.05, 0, w, 0.1, d, 0, 1);
  // the red carpet: in from the door, across the lobby, and its last stretch straight up to the receptionist
  // (owner 2026-11-29: the end points at the receptionist)
  b.box('brand', HOTEL_DOOR.x, 0.004, 1.95, 1.3, 0.01, 5.2);
  b.box('brand', -2.3, 0.005, 0, 5.9, 0.01, 1.3);
  b.box('brand', -4.6, 0.006, -1.65, 1.3, 0.01, 2.0);
  b.box('gold', -4.6, 0.007, -2.6, 1.3, 0.01, 0.08);
  // the rug under the guests' table
  b.box('gold', 5.2, 0.004, 1.8, 3.4, 0.01, 3.8);
  b.box('court', 5.2, 0.006, 1.8, 3.2, 0.01, 3.6);
  // walls: back and sides full height, a low front wall with the glass door
  b.box('wall6', 0, H / 2, z0 - 0.1, w + 0.4, H, 0.2);
  for (const s of [-1, 1]) b.box('wall1', s * (x1 + 0.1), H / 2, 0, 0.2, H, d + 0.4);
  for (const s of [-1, 1]) b.box('timber', s * (x1 - 0.01), 0.45, 0, 0.04, 0.9, d);
  b.box('timber', 0, 0.45, z0 + 0.01, w, 0.9, 0.04);
  const doorL = HOTEL_DOOR.x - HOTEL_DOOR.half;
  const doorR = HOTEL_DOOR.x + HOTEL_DOOR.half;
  b.box('wall1', (x0 + doorL) / 2, 0.2, z1 + 0.1, doorL - x0 + 0.2, 0.4, 0.2);
  b.box('wall1', (doorR + x1) / 2, 0.2, z1 + 0.1, x1 - doorR + 0.2, 0.4, 0.2);
  // the glass door: two frames, two glass leaves standing open
  for (const x of [doorL, doorR]) b.box('gold', x, 0.6, z1 + 0.1, 0.1, 1.2, 0.24);
  for (const s of [-1, 1]) b.box('glass', HOTEL_DOOR.x + s * 0.45, 0.55, z1 + 0.35, 0.04, 1.0, 0.5);
  b.box('trim', HOTEL_DOOR.x, 0.006, z1 - 0.45, HOTEL_DOOR.half * 1.7, 0.01, 0.7); // doormat

  // the reception desk: wooden body, stone top, a gold stripe, a screen and a bell; the shelf of keys behind it
  const k = HOTEL_DESK;
  const kw = k.x1 - k.x0;
  const kd = k.z1 - k.z0;
  const kx = (k.x0 + k.x1) / 2;
  const kz = (k.z0 + k.z1) / 2;
  b.box('timber', kx, 0.52, kz, kw, 1.04, kd);
  b.box('stone', kx, 1.07, kz, kw + 0.1, 0.06, kd + 0.12);
  b.box('gold', kx, 0.75, k.z1 + 0.01, kw, 0.07, 0.02);
  b.box('post', kx - 1.2, 1.25, kz - 0.1, 0.5, 0.32, 0.04);
  b.box('post', kx - 1.2, 1.12, kz - 0.05, 0.12, 0.06, 0.12);
  b.cyl('gold', kx + 1.4, 1.1, kz + 0.05, 0.08, 0.06, 14, 0.4);
  b.box('timber', kx, 1.55, z0 + 0.15, kw - 0.4, 0.05, 0.25);
  for (let i = 0; i < 10; i++) b.box('gold', kx - 1.8 + i * 0.4, 1.68, z0 + 0.17, 0.06, 0.2, 0.04);
  // the lifts: frames, steel doors with a seam, lit indicators above, call buttons
  for (const lx of HOTEL_LIFTS) {
    b.box('stone', lx, 1.2, z0 + 0.03, 1.6, 2.4, 0.08);
    b.box('roof5', lx, 1.1, z0 + 0.08, 1.2, 2.1, 0.04);
    b.box('post', lx, 1.1, z0 + 0.1, 0.02, 2.1, 0.02);
    b.box('flat:lamp', lx, 2.32, z0 + 0.09, 0.5, 0.12, 0.02);
    b.box('gold', lx + 0.95, 1.2, z0 + 0.06, 0.1, 0.2, 0.04);
  }
  // the guests' table (owner 2026-11-29): a round wooden table between two cream settees, tea cups and flowers on it,
  // a guest waiting to check in on one of them
  const t = HOTEL_TABLE;
  const tcx = (t.x0 + t.x1) / 2;
  const tcz = (t.z0 + t.z1) / 2;
  b.cyl('post', tcx, 0, tcz, 0.12, 0.4, 10);
  b.cyl('timber', tcx, 0.38, tcz, 0.7, 0.06, 24);
  for (const [dx, dz] of [
    [-0.3, -0.15],
    [0.3, -0.15],
    [0, 0.25],
  ] as const)
    b.cyl('frame', tcx + dx, 0.44, tcz + dz, 0.07, 0.07, 10);
  b.cyl('glass', tcx + 0.05, 0.44, tcz - 0.05, 0.08, 0.22, 10);
  b.sphere('flower1', tcx + 0.05, 0.72, tcz - 0.05, 0.12);
  b.sphere('flower2', tcx + 0.15, 0.68, tcz + 0.02, 0.08);
  for (const st of HOTEL_SETTEES) {
    const sx = (st.x0 + st.x1) / 2;
    const sz = (st.z0 + st.z1) / 2;
    const sw = st.x1 - st.x0;
    const sd = st.z1 - st.z0;
    const back = sz < tcz ? st.z0 + 0.1 : st.z1 - 0.1; // the back away from the table
    b.box('wood', sx, 0.14, sz, sw, 0.28, sd);
    b.box('awning2', sx, 0.32, sz, sw - 0.12, 0.1, sd - 0.06);
    b.box('wood', sx, 0.55, back, sw, 0.5, 0.16);
    b.box('awning2', sx, 0.58, back + (sz < tcz ? 0.1 : -0.1), sw - 0.2, 0.36, 0.06);
    for (const s of [-1, 1]) b.box('wood', sx + s * (sw / 2 - 0.08), 0.42, sz, 0.16, 0.28, sd);
  }
  // the luggage trolley: base, gold frame and hanging rail, two suitcases on it
  const tr = HOTEL_TROLLEY;
  const tx = (tr.x0 + tr.x1) / 2;
  const tz = (tr.z0 + tr.z1) / 2;
  b.box('post', tx, 0.16, tz, tr.x1 - tr.x0, 0.06, tr.z1 - tr.z0);
  for (const s of [-1, 1])
    b.box('gold', tx, 0.95, tz + s * ((tr.z1 - tr.z0) / 2 - 0.05), tr.x1 - tr.x0 - 0.1, 1.6, 0.05);
  b.box('gold', tx, 1.75, tz, 0.05, 0.05, tr.z1 - tr.z0);
  b.box('brand', tx - 0.15, 0.48, tz - 0.2, 0.55, 0.6, 0.35);
  b.box('primary', tx + 0.1, 0.42, tz + 0.25, 0.5, 0.5, 0.3);
  // the chandelier over the middle of the lobby
  b.cyl('gold', 0, 2.2, -0.3, 0.02, 0.6, 6);
  b.cyl('gold', 0, 2.05, -0.3, 0.6, 0.06, 18);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    b.sphere('flat:lamp', Math.cos(ang) * 0.55, 2.05, -0.3 + Math.sin(ang) * 0.55, 0.09);
  }
  b.sphere('flat:lamp', 0, 1.95, -0.3, 0.16);
  for (const p of HOTEL_PLANTS) pot(b, p.x, p.z, 1.1);
}

/**
 * Room 816 (V26-62): carpet, the window with curtains over the king bed, bedside tables with lamps and the phone, the
 * desk with a TV and a chair, the wardrobe, the luggage rack by the door, an armchair; low front wall with the door.
 */
export function buildSuite(b: Builder): void {
  const { x0, x1, z0, z1 } = SUITE_BOX;
  const w = x1 - x0;
  const d = z1 - z0;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const H = HOTEL_WALL_H;
  b.box('court', cx, -0.05, cz, w, 0.1, d);
  b.box('wall1', cx, 0.004, cz + 1.2, w - 2.4, 0.01, d - 3.4);
  // walls; the window with its curtains on the back wall
  b.box('wall1', cx, H / 2, z0 - 0.1, w + 0.4, H, 0.2);
  for (const sd of [-1, 1]) b.box('wall1', cx + sd * (w / 2 + 0.1), H / 2, cz, 0.2, H, d + 0.4);
  b.box('frame', cx, 1.6, z0 + 0.02, 3.6, 1.6, 0.04);
  b.box('glass', cx, 1.6, z0 + 0.05, 3.3, 1.35, 0.02);
  b.box('flat:lamp', cx, 1.6, z0 + 0.06, 3.0, 0.04, 0.01);
  for (const sd of [-1, 1]) b.box('wall3', cx + sd * 2.05, 1.5, z0 + 0.12, 0.5, 2.0, 0.08);
  const doorL = SUITE_DOOR.x - SUITE_DOOR.half;
  const doorR = SUITE_DOOR.x + SUITE_DOOR.half;
  b.box('wall1', (x0 + doorL) / 2, 0.2, z1 + 0.1, doorL - x0 + 0.2, 0.4, 0.2);
  b.box('wall1', (doorR + x1) / 2, 0.2, z1 + 0.1, x1 - doorR + 0.2, 0.4, 0.2);
  for (const x of [doorL, doorR]) b.box('wood', x, 0.6, z1 + 0.1, 0.12, 1.2, 0.26);
  b.box('door', SUITE_DOOR.x - SUITE_DOOR.half + 0.08, 0.6, z1 + 0.6, 0.06, 1.1, 0.9);
  // the king bed: frame, mattress, duvet, pillows, headboard
  const bd = SUITE_BED;
  const bx = (bd.x0 + bd.x1) / 2;
  const bw = bd.x1 - bd.x0;
  b.box('wood', bx, 0.2, (bd.z0 + bd.z1) / 2, bw, 0.4, bd.z1 - bd.z0);
  b.box('frame', bx, 0.5, (bd.z0 + bd.z1) / 2 + 0.05, bw - 0.1, 0.22, bd.z1 - bd.z0 - 0.2);
  b.box('awning2', bx, 0.63, (bd.z0 + bd.z1) / 2 + 0.6, bw - 0.05, 0.08, bd.z1 - bd.z0 - 1.3);
  b.box('wall3', bx, 0.68, bd.z1 - 0.5, bw - 0.05, 0.03, 0.35);
  for (const sd of [-1, 1]) b.box('frame', bx + sd * 0.95, 0.7, bd.z0 + 0.45, 1.5, 0.22, 0.55);
  b.box('wood', bx, 0.9, bd.z0 + 0.06, bw + 0.2, 1.8, 0.12);
  // bedside tables with lamps; the phone on the right one
  for (const n of SUITE_NIGHTSTANDS) {
    const nx = (n.x0 + n.x1) / 2;
    const nz = (n.z0 + n.z1) / 2;
    b.box('wood', nx, 0.3, nz, n.x1 - n.x0, 0.6, n.z1 - n.z0);
    b.cyl('gold', nx - 0.15, 0.6, nz - 0.1, 0.08, 0.35, 10);
    b.cyl('awning2', nx - 0.15, 0.95, nz - 0.1, 0.2, 0.22, 14, 0.7);
  }
  b.box('post', SUITE_PHONE.x + 0.1, 0.65, SUITE_PHONE.z + 0.05, 0.26, 0.1, 0.2);
  b.box('frame', SUITE_PHONE.x + 0.1, 0.72, SUITE_PHONE.z + 0.05, 0.28, 0.05, 0.08);
  // desk with a TV and a chair, the wardrobe, the armchair, the luggage rack
  const dk = SUITE_DESK;
  b.box('wood', (dk.x0 + dk.x1) / 2, 0.38, (dk.z0 + dk.z1) / 2, dk.x1 - dk.x0, 0.06, dk.z1 - dk.z0);
  for (const sd of [-1, 1])
    b.box(
      'wood',
      (dk.x0 + dk.x1) / 2,
      0.18,
      (dk.z0 + dk.z1) / 2 + sd * 1.1,
      dk.x1 - dk.x0,
      0.36,
      0.06,
    );
  b.box('post', dk.x0 + 0.1, 1.15, (dk.z0 + dk.z1) / 2, 0.06, 0.75, 1.3);
  b.box('post', dk.x0 + 0.14, 1.15, (dk.z0 + dk.z1) / 2, 0.02, 0.66, 1.2);
  b.box('cobble', dk.x1 + 0.45, 0.28, (dk.z0 + dk.z1) / 2 + 0.4, 0.5, 0.06, 0.5);
  b.box('cobble', dk.x1 + 0.68, 0.55, (dk.z0 + dk.z1) / 2 + 0.4, 0.06, 0.55, 0.5);
  const wd = SUITE_WARDROBE;
  b.box('wood', (wd.x0 + wd.x1) / 2, 1.1, (wd.z0 + wd.z1) / 2, wd.x1 - wd.x0, 2.2, wd.z1 - wd.z0);
  b.box('gold', wd.x0 - 0.01, 1.1, (wd.z0 + wd.z1) / 2, 0.02, 0.3, 0.06);
  const ac = SUITE_ARMCHAIR;
  b.box(
    'cobble',
    (ac.x0 + ac.x1) / 2,
    0.24,
    (ac.z0 + ac.z1) / 2,
    ac.x1 - ac.x0,
    0.48,
    ac.z1 - ac.z0,
  );
  b.box('cobble', (ac.x0 + ac.x1) / 2, 0.64, ac.z0 + 0.12, ac.x1 - ac.x0, 0.5, 0.24);
  const rk = SUITE_RACK;
  b.box('gold', (rk.x0 + rk.x1) / 2, 0.42, (rk.z0 + rk.z1) / 2, rk.x1 - rk.x0, 0.04, rk.z1 - rk.z0);
  for (const sd of [-1, 1])
    b.box(
      'gold',
      (rk.x0 + rk.x1) / 2 + sd * 0.45,
      0.21,
      (rk.z0 + rk.z1) / 2,
      0.04,
      0.42,
      rk.z1 - rk.z0,
    );
  pot(b, x1 - 0.5, z0 + 0.5, 0.9);
}

/**
 * Around room 816 (owner 2026-11-30: both sides look like the hotel corridor, in beige tones): a U of corridors round the
 * room — patterned beige carpet with a taupe runner and gold edges, the walls of the neighbouring rooms with their doors and gold number
 * plates, wall lights, paintings, console tables with flowers, plants in the corners, a green exit sign, the housekeeping
 * cart by the door of 816. Beyond the corridor walls: the dark void of the building.
 */
export function buildCorridor(b: Builder): void {
  const { x0, x1, z0, z1 } = SUITE_BOX;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const H = HOTEL_WALL_H;
  const wide = 4.8; // corridor width
  const zBack = z0 - 2.2;
  const zFront = z1 + 3.4;
  const outer = x1 + 0.2 + wide; // the corridor's outer wall (mirrored on the left)
  // the building's dark void over the street paving of the lobby area (never walked on)
  b.box('cobble', cx, -0.04, cz, 80, 0.04, 40);
  // the corridors: both sides along the room, and the front one past its door
  const carpet = (x: number, z: number, w: number, d: number, along: 'x' | 'z') => {
    b.box('cobble2@tiles', x, -0.01, z, w, 0.02, d, 0, 1);
    if (along === 'z') {
      b.box('kerb', x, 0.004, z, 1.3, 0.01, d);
      for (const s of [-1, 1]) b.box('gold', x + s * 0.68, 0.006, z, 0.06, 0.01, d);
    } else {
      b.box('kerb', x, 0.003, z, w, 0.01, 1.3);
      for (const s of [-1, 1]) b.box('gold', x, 0.005, z + s * 0.68, w, 0.01, 0.06);
    }
  };
  for (const s of [-1, 1])
    carpet(cx + s * (x1 + 0.2 + wide / 2), (zBack + zFront) / 2, wide, zFront - zBack, 'z');
  carpet(cx, z1 + 1.7, 2 * outer, 3.4, 'x');
  // the corridor walls with the neighbours' doors, number plates and lights; paintings on the walls of 816
  for (const s of [-1, 1]) {
    const wx = cx + s * (outer + 0.15);
    const face = wx - s * 0.17; // the corridor side of the outer wall
    b.box('wall1', wx, H / 2, (zBack + zFront) / 2, 0.3, H, zFront - zBack);
    b.box('wood', face, 0.12, (zBack + zFront) / 2, 0.04, 0.24, zFront - zBack);
    for (const [i, dz] of [-42.2, -37.4].entries()) {
      b.box('frame', face, 1.15, dz, 0.05, 2.3, 1.2);
      b.box('door', face - s * 0.02, 1.1, dz, 0.04, 2.1, 1.0);
      b.box('gold', face - s * 0.05, 1.12, dz + 0.36, 0.04, 0.08, 0.08);
      b.box('gold', face - s * 0.05, 1.85, dz - 0.75, 0.03, 0.14, 0.26); // number plate (8xx)
      // seen from above: the door's frame jutting out over it and the mat in front of it
      b.box('wood', face - s * 0.12, 2.35, dz, 0.24, 0.12, 1.4);
      b.box('gold', face - s * 0.22, 2.42, dz, 0.06, 0.04, 0.5);
      b.box('trim', face - s * 0.45, 0.012, dz, 0.7, 0.01, 1.1);
      b.box('flat:lamp', face - s * 0.06, 1.9, dz + (i === 0 ? 1.6 : -1.6), 0.08, 0.22, 0.16);
    }
    // a console table with flowers between the doors
    b.box('wood', face - s * 0.25, 0.75, -39.8, 0.45, 0.06, 1.2);
    for (const u of [-1, 1])
      b.box('wood', face - s * 0.25, 0.37, -39.8 + u * 0.5, 0.06, 0.74, 0.06);
    b.cyl('glass', face - s * 0.25, 0.78, -39.8, 0.1, 0.3, 10);
    b.sphere('flower1', face - s * 0.25, 1.15, -39.8, 0.16);
    b.sphere('flower2', face - s * 0.25 + 0.08, 1.1, -39.7, 0.1);
    // a painting and a wall light on the outer face of room 816's side wall
    const rw = cx + s * (x1 + 0.22);
    b.box('gold', rw, 1.45, -40.5, 0.04, 0.9, 1.3);
    b.box('wall3', rw + s * 0.01, 1.45, -40.5, 0.04, 0.75, 1.15);
    b.box('flat:lamp', rw + s * 0.04, 1.9, -37.6, 0.08, 0.22, 0.16);
    // plants in the corners of the corridor, the wall across its far end
    pot(b, cx + s * (outer - 0.5), zBack + 0.6, 0.9);
    pot(b, cx + s * (outer - 0.5), zFront - 0.6, 0.9);
  }
  b.box('wall1', cx, H / 2, zBack - 0.15, 2 * outer + 0.6, H, 0.3);
  for (const s of [-1, 1]) {
    const dx = cx + s * (x1 + 0.2 + wide / 2);
    b.box('frame', dx, 1.15, zBack + 0.02, 1.3, 2.3, 0.05);
    b.box(s > 0 ? 'stone' : 'door', dx, 1.1, zBack + 0.05, 1.1, 2.1, 0.04);
    b.box('gold', dx + 0.4, 1.1, zBack + 0.08, 0.08, 0.06, 0.04);
    if (s < 0) b.box('gold', dx, 2.0, zBack + 0.08, 0.3, 0.14, 0.02); // room 814
    for (const u of [-1, 1]) b.box('flat:lamp', dx + u * 1.3, 1.9, zBack + 0.08, 0.16, 0.22, 0.06);
  }
  // the green exit sign over the far end of the right corridor
  b.box('leaf', cx + x1 + 0.2 + wide / 2, 2.55, zBack + 0.03, 0.8, 0.26, 0.04);
  b.box('flat:lamp', cx + x1 + 0.2 + wide / 2, 2.55, zBack + 0.06, 0.6, 0.09, 0.01);
  // the housekeeping cart by the door of 816
  const tx = SUITE_DOOR.x + 1.4;
  const tz = z1 + 1.0;
  b.box('frame', tx, 0.45, tz, 0.9, 0.7, 0.55);
  b.box('wall6', tx, 0.85, tz, 0.94, 0.06, 0.6);
  for (let i = 0; i < 3; i++) b.box('frame', tx - 0.25 + i * 0.25, 0.95, tz, 0.2, 0.14, 0.3);
  b.box('kerb', tx + 0.5, 0.45, tz, 0.08, 0.6, 0.5);
}

/** Props shown while the story state lists them: the suitcase on the rack, the room-service tray on the desk. */
export function hotelPropGroups(material: (key: string) => Material): Record<string, Group> {
  const make = (draw: (b: Builder) => void): Group => {
    const b = new Builder();
    draw(b);
    const g = new Group();
    for (const m of b.meshes(material)) g.add(m);
    return g;
  };
  const rk = SUITE_RACK;
  const dk = SUITE_DESK;
  return {
    rackSuitcase: make((b) => {
      b.box('primary', (rk.x0 + rk.x1) / 2, 0.62, (rk.z0 + rk.z1) / 2, 0.8, 0.36, 0.5);
      b.box('post', (rk.x0 + rk.x1) / 2, 0.82, (rk.z0 + rk.z1) / 2, 0.3, 0.05, 0.08);
    }),
    tray: make((b) => {
      const x = (dk.x0 + dk.x1) / 2;
      const z = (dk.z0 + dk.z1) / 2 + 0.6;
      b.box('gold', x, 0.43, z, 0.55, 0.03, 0.75);
      b.cyl('frame', x, 0.45, z - 0.12, 0.15, 0.09, 16, 1.3);
      b.cyl('wood', x, 0.52, z - 0.12, 0.16, 0.02, 16);
      b.cyl('frame', x + 0.05, 0.45, z + 0.22, 0.06, 0.11, 12);
    }),
  };
}

/** Outside: the sidewalk round the hotel, the entrance canopy over the door, potted plants, lamps and a bench. */
export function buildHotelOutside(b: Builder): void {
  const rng = seeded(32);
  const { x1, z1 } = HOTEL_BOX;
  b.box('paving@paving', 0, -0.09, 0, 90, 0.1, 70, 0, 1);
  b.box('kerb', 0, -0.035, z1 + 0.75, 90, 0.01, 0.9);
  // the entrance canopy: an open gold frame on two posts with a narrow navy valance at its outer edge — seen from above
  // it never hides the HV standing inside the door
  const cz0 = z1 + 0.3;
  const cz1 = z1 + 2.4;
  for (const s of [-1, 1]) {
    b.cyl('gold', HOTEL_DOOR.x + s * 1.3, -0.04, cz1 - 0.1, 0.06, 2.3, 10);
    b.box('gold', HOTEL_DOOR.x + s * 1.5, 2.3, (cz0 + cz1) / 2, 0.06, 0.06, cz1 - cz0);
  }
  b.box('navy', HOTEL_DOOR.x, 2.24, cz1 - 0.12, 3.06, 0.2, 0.24);
  b.box('gold', HOTEL_DOOR.x, 2.12, cz1 + 0.01, 3.06, 0.05, 0.04);
  b.box('brand', HOTEL_DOOR.x, -0.03, z1 + 1.2, 1.4, 0.01, 2.2);
  for (const s of [-1, 1]) {
    planter(b, HOTEL_DOOR.x + s * 2.2, z1 + 0.8, rng, -0.04);
    lamp(b, s * (x1 + 1.3), z1 + 0.9, -0.04);
    lamp(b, s * (x1 + 1.3), -2.4, -0.04);
    planter(b, s * (x1 + 2.4), 1.6, rng, -0.04);
    planter(b, s * (x1 + 2.4), -3.4, rng, -0.04);
    bench(b, s * (x1 + 1.3), 0.0, -s * (Math.PI / 2), -0.04);
  }
}

/** The "前台" sign over the desk (Hanzi drawn into a canvas; decoration). */
export function hotelSigns(font: string): { meshes: Mesh[]; dispose: () => void } {
  const out: Mesh[] = [];
  const textures: CanvasTexture[] = [];
  const materials: MeshBasicMaterial[] = [];
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 192;
    const g = canvas.getContext('2d');
    if (g) {
      g.fillStyle = '#1d2c5e';
      g.fillRect(0, 0, 512, 192);
      g.strokeStyle = '#e9b949';
      g.lineWidth = 10;
      g.strokeRect(8, 8, 496, 176);
      g.fillStyle = '#ffe7a3';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `bold 120px ${font}`;
      g.fillText('前台', 256, 100);
      const tex = new CanvasTexture(canvas);
      tex.colorSpace = SRGBColorSpace;
      const m = new MeshBasicMaterial({ map: tex });
      textures.push(tex);
      materials.push(m);
      const sign = new Mesh(new PlaneGeometry(1.6, 0.6), m);
      // at the left end of the desk: the "Nói chuyện" marker over the receptionist never hides it
      sign.position.set(HOTEL_DESK.x0 + 0.6, 2.25, HOTEL_BOX.z0 + 0.02);
      out.push(sign);
    }
  }
  return {
    meshes: out,
    dispose: () => {
      for (const t of textures) t.dispose();
      for (const m of materials) m.dispose();
    },
  };
}

/** What the characters wear or hold: the receptionist's scarf, the bellboy's cap, the HV's suitcase (shown while held). */
export function hotelProps(
  who: string,
  material: (key: string) => Material,
): { group: Group; held?: Record<string, Group> } {
  const b = new Builder();
  const group = new Group();
  if (who === 'reception') {
    b.box('brand', 0, 1.42, 0.2, 0.42, 0.1, 0.12);
    b.box('brand', 0.08, 1.3, 0.25, 0.1, 0.2, 0.05);
    b.box('gold', -0.14, 1.0, 0.27, 0.12, 0.06, 0.03);
  }
  if (who === 'housekeeper') {
    b.box('frame', 0, 0.75, 0.27, 0.56, 0.6, 0.05);
    b.box('awning2', 0, 2.2, -0.05, 0.7, 0.12, 0.6);
  }
  if (who === 'bellboy') {
    b.cyl('brand', 0, 2.3, 0, 0.42, 0.26, 18);
    b.box('gold', 0, 2.33, 0.4, 0.5, 0.06, 0.06);
    for (let i = 0; i < 3; i++) b.sphere('gold', 0.0, 1.25 - i * 0.18, 0.28, 0.035);
  }
  for (const m of b.meshes(material)) group.add(m);
  if (who !== 'you') return { group };
  // the suitcase by the HV's right hand (body units: the figure is scaled by FIGURE_SCALE)
  const sb = new Builder();
  sb.box('primary', 0.62, 0.62, -0.25, 0.32, 0.82, 0.58);
  sb.box('post', 0.62, 1.08, -0.25, 0.06, 0.12, 0.22);
  sb.box('post', 0.62, 0.62, 0.05, 0.34, 0.08, 0.02);
  const suitcase = new Group();
  for (const m of sb.meshes(material)) suitcase.add(m);
  suitcase.visible = false;
  group.add(suitcase);
  return { group, held: { suitcase } };
}
