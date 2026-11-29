/**
 * 022 V26-61 / V26-64 — topic 8 "Ga tàu" in 3D: the station hall with the ticket counter "售票处", the platform gates
 * "检票口" with a departures board and waiting benches, and on the right behind a railing the platform "站台" under its
 * canopy, where the conductor waits at the door of the train. Through the low glass back wall the tracks run along the
 * whole station; the train pulls in after stage 2 (and stands still). The time jump between stages 1 and 2 is a fade.
 */
import { STATION, TOPIC_STORIES } from '@sat/shared';
import type { Builder } from '../village/city-art';
import { counter, figure, group, pot, signs, slab } from './art-kit';
import type { PlaceArt } from './story-place';

const room = TOPIC_STORIES.find((t) => t.def.topic === 'ga-tau-san-bay')?.room;
/** The camera keeps this much above the back wall: the tracks and the train behind it show. */
const VIEW_H = 6.2;
/** The middle of the tracks, behind the back wall. */
const TRACK_Z = STATION.box.z0 - 1.6;

function build(b: Builder): void {
  const { x0, x1, z0, z1 } = STATION.box;
  const w = x1 - x0;
  const d = z1 - z0;
  const pl = STATION.railing.x0;
  b.box('paving@paving', 0, -0.12, 0, 90, 0.1, 70, 0, 1);
  b.box('frame@tiles', 0, -0.05, (z0 + z1) / 2, w, 0.1, d, 0, 1);
  // the platform: stone slabs behind the railing, a yellow safety line along its edge
  b.box(
    'stone@paving',
    (pl + x1) / 2,
    -0.03,
    (z0 + STATION.railing.z0) / 2,
    x1 - pl,
    0.08,
    STATION.railing.z0 - z0,
    0,
    1,
  );
  b.box('gold', (pl + x1) / 2, 0.02, z0 + 0.35, x1 - pl, 0.01, 0.14);
  // side walls; the low glass back wall of the hall (sill, mullions, beam) — open over the platform; the front wall
  for (const s of [-1, 1])
    b.box('wall5', s > 0 ? x1 + 0.1 : x0 - 0.1, 1.5, (z0 + z1) / 2, 0.2, 3.0, d + 0.4);
  const gw = pl - x0;
  b.box('stone', x0 + gw / 2, 0.3, z0 - 0.1, gw + 0.2, 0.6, 0.2);
  b.box('glass', x0 + gw / 2, 0.75, z0 - 0.1, gw, 0.3, 0.04);
  for (let x = x0; x <= pl + 0.01; x += 2.2) b.box('post', x, 1.6, z0 - 0.1, 0.08, 3.2, 0.12);
  b.box('post', x0 + gw / 2, 3.2, z0 - 0.1, gw + 0.2, 0.12, 0.16);
  const l = STATION.door.x - STATION.door.half;
  const r = STATION.door.x + STATION.door.half;
  b.box('wall5', (x0 + l) / 2, 0.2, z1 + 0.1, l - x0 + 0.2, 0.4, 0.2);
  b.box('wall5', (r + x1) / 2, 0.2, z1 + 0.1, x1 - r + 0.2, 0.4, 0.2);
  for (const x of [l, r]) b.box('gold', x, 0.6, z1 + 0.1, 0.1, 1.2, 0.24);
  // the ticket counter with two glass windows
  const tc = STATION.ticketCounter;
  counter(b, tc, 'roof4', 'stone', 'frame', 1.0);
  for (let i = 0; i < 2; i++)
    b.box('glass', tc.x0 + 1.4 + i * 2.2, 1.5, tc.z1 - 0.05, 1.8, 0.9, 0.03);
  // the platform gates: a row of ticket barriers with lit readers
  const g = STATION.gates;
  for (let i = 0; i <= 4; i++) {
    const x = g.x0 + i * ((g.x1 - g.x0) / 4);
    b.box('stone', x, 0.5, (g.z0 + g.z1) / 2, 0.25, 1.0, g.z1 - g.z0 + 0.3);
    b.box('flat:lamp', x, 1.02, g.z1 + 0.05, 0.16, 0.04, 0.12);
  }
  // the departures board over the gates, the big station clock on the left wall
  b.box('post', 1.0, 2.75, -5.0, 4.2, 1.1, 0.12);
  for (let i = 0; i < 4; i++) b.box('flat:lamp', 1.0, 3.1 - i * 0.22, -4.93, 3.8, 0.08, 0.01);
  b.box('navy', -3.4, 2.3, -5.88, 1.1, 1.1, 0.06);
  b.box('frame', -3.4, 2.3, -5.84, 0.94, 0.94, 0.02);
  b.box('navy', -3.4, 2.45, -5.82, 0.05, 0.32, 0.01);
  b.box('navy', -3.29, 2.3, -5.82, 0.24, 0.05, 0.01);
  // the railing between the hall and the platform
  const rl = STATION.railing;
  b.box('post', (rl.x0 + rl.x1) / 2, 1.0, (rl.z0 + rl.z1) / 2, rl.x1 - rl.x0, 0.06, 0.08);
  for (let x = rl.x0; x <= rl.x1 + 0.01; x += 0.9)
    b.box('post', x, 0.5, (rl.z0 + rl.z1) / 2, 0.06, 1.0, 0.06);
  // benches
  for (const bn of STATION.benches) {
    slab(b, 'roof4', bn, 0.32, 0.08);
    b.box('roof4', (bn.x0 + bn.x1) / 2, 0.62, bn.z1 - 0.05, bn.x1 - bn.x0, 0.5, 0.08);
    for (const x of [bn.x0 + 0.2, bn.x1 - 0.2])
      b.box('post', x, 0.16, (bn.z0 + bn.z1) / 2, 0.06, 0.32, 0.3);
  }
  pot(b, x0 + 0.6, z1 - 0.6, 1.1);
  pot(b, pl - 0.7, z1 - 0.6, 1.1);
}

/** Behind the back wall: the tracks on sleepers along the whole station, the platform canopy and a signal. */
function outside(b: Builder): void {
  const { x0, x1 } = STATION.box;
  b.box('kerb', 0, -0.08, TRACK_Z, 60, 0.04, 3.2);
  for (let x = -30; x < 30; x += 0.6) b.box('timber', x, -0.04, TRACK_Z, 0.18, 0.04, 2.0);
  for (const dz of [-0.55, 0.55]) b.box('post', 0, 0.0, TRACK_Z + dz, 60, 0.05, 0.06);
  // the canopy along the platform edge: posts and a slim roof beam with lamps (the train stays in view)
  const pl = STATION.railing.x0;
  const cz = STATION.box.z0 + 0.6;
  for (let x = pl + 0.4; x <= x1; x += 2.6) b.box('post', x, 1.75, cz, 0.14, 3.5, 0.14);
  b.box('roof4', (pl + x1) / 2, 3.55, cz, x1 - pl + 1.0, 0.12, 0.7);
  for (let x = pl + 1.7; x < x1; x += 2.6) b.box('flat:lamp', x, 3.45, cz, 0.6, 0.06, 0.2);
  // a signal at the end of the platform
  b.box('post', x1 + 1.2, 1.4, TRACK_Z - 1.4, 0.1, 2.8, 0.1);
  b.box('frame', x1 + 1.2, 2.6, TRACK_Z - 1.4, 0.3, 0.6, 0.2);
  b.box('leaf', x1 + 1.2, 2.75, TRACK_Z - 1.29, 0.14, 0.14, 0.02);
  b.box('stone', x0 - 1.4, 0.5, TRACK_Z + 1.9, 0.6, 1.0, 0.6);
}

/** The train that pulls in after stage 2: white carriages with a blue stripe, the door open at the conductor. */
function train(b: Builder): void {
  const door = STATION.conductor.x;
  const z = TRACK_Z;
  const face = z + 0.91;
  b.box('frame', 2.0, 1.05, z, 26, 1.9, 1.8);
  b.box('kerb', 2.0, 2.03, z, 26, 0.08, 1.6);
  b.box('navy', 2.0, 0.6, face, 26, 0.18, 0.02);
  b.box('brand', 2.0, 1.85, face, 26, 0.06, 0.02);
  for (let x = -10.4; x < 14.6; x += 1.0)
    if (Math.abs(x - door) > 0.8) b.box('glass', x, 1.35, face, 0.62, 0.5, 0.02);
  for (const x of [-4.5, 2.5, 9.5]) b.box('post', x, 1.05, face, 0.06, 1.9, 0.03);
  // the open door: dark inside, a step
  b.box('navy', door, 0.95, face + 0.005, 0.9, 1.5, 0.02);
  b.box('post', door, 0.18, face + 0.25, 1.0, 0.06, 0.5);
  // the nose of the train on the left end
  b.sphere('frame', -11.0, 1.05, z, 0.95, 0.9, 0.9);
  b.box('glass', -11.4, 1.4, z, 0.4, 0.4, 1.3);
}

export const STATION_ART: PlaceArt | null = room
  ? {
      room,
      wallH: VIEW_H,
      figures: {
        seller: figure('female', 'light', 'bun', 'black', 'vest', 'skirt', 'leather'),
        gateStaff: figure('male', 'tan', 'side', 'black', 'jacket', 'pants', 'leather'),
        conductor: figure('female', 'rosy', 'bob', 'brown', 'jacket', 'skirt', 'leather'),
        guest1: figure('male', 'golden', 'spiky', 'brown', 'hoodie', 'pants', 'sneakers'),
        guest2: figure('female', 'light', 'long', 'black', 'sweater', 'flare', 'boots'),
      },
      walkers: ['you'],
      sitters: ['guest2'],
      crowd: ['guest1', 'guest2'],
      hidden: [],
      fixed: ['seller', 'gateStaff', 'conductor', 'guest1', 'guest2'],
      companion: null,
      friendNear: {},
      seats: {},
      movers: ['you'],
      build(b) {
        build(b);
        outside(b);
      },
      signs: (font) =>
        signs(
          [
            {
              text: '售票处',
              x: -7.1,
              y: 2.6,
              z: -5.7,
              w: 1.8,
              h: 0.55,
              bg: '#0d2a78',
              fg: '#ffffff',
              border: '#3fb6ec',
            },
            {
              text: '检票口',
              x: 1.0,
              y: 2.0,
              z: -4.9,
              w: 1.6,
              h: 0.45,
              bg: '#2f7a52',
              fg: '#ffffff',
            },
            {
              text: '站台',
              x: 8.2,
              y: 2.9,
              z: STATION.box.z0 + 0.62,
              w: 1.4,
              h: 0.5,
              bg: '#0d2a78',
              fg: '#ffffff',
              border: '#3fb6ec',
            },
          ],
          font,
        ),
      propGroups: (material) => ({ train: group(material, train) }),
      characterProps: (who, material) => {
        const g = group(material, (b) => {
          if (who === 'gateStaff' || who === 'conductor') {
            b.cyl('navy', 0, 2.25, 0, 0.42, 0.16, 16);
            b.box('gold', 0, 2.3, 0.4, 0.36, 0.05, 0.12);
          }
          if (who === 'conductor') b.box('brand', 0.42, 1.25, 0, 0.08, 0.16, 0.3);
          if (who === 'guest1') {
            b.box('primary', 0.62, 0.62, -0.25, 0.32, 0.82, 0.58);
            b.box('post', 0.62, 1.08, -0.25, 0.06, 0.12, 0.22);
          }
        });
        if (who !== 'you') return { group: g };
        const suitcase = group(material, (b) => {
          b.box('brand', 0.62, 0.62, -0.25, 0.32, 0.82, 0.58);
          b.box('post', 0.62, 1.08, -0.25, 0.06, 0.12, 0.22);
        });
        suitcase.visible = false;
        g.add(suitcase);
        return { group: g, held: { suitcase } };
      },
      extras: [],
      timing: (move) =>
        move === 'nextMorning'
          ? { wait: 2200, fade: true }
          : move === 'trainArrives'
            ? { wait: 1600 }
            : {},
    }
  : null;
