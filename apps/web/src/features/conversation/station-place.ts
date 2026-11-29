/**
 * 022 V26-61 — topic 8 "Ga tàu & sân bay" in 3D (spec §7 #8): one combined terminal for "Sân bay" and "Ga tàu" — the
 * train ticket counter "售票处", the platform gates "检票口" with waiting benches, the check-in counter "值机" with its
 * baggage belt and scale, a departures board; through the low glass back wall: the platform with a train on the left, the
 * apron with a parked plane on the right (both standing still). The time jumps between stages are fades.
 */
import { STATION, TOPIC_STORIES } from '@sat/shared';
import type { Builder } from '../village/city-art';
import { counter, figure, group, pot, signs, slab } from './art-kit';
import type { PlaceArt } from './story-place';

const room = TOPIC_STORIES.find((t) => t.def.topic === 'ga-tau-san-bay')?.room;
/** The camera keeps this much above the back wall: the platform and the apron behind it show. */
const VIEW_H = 6.2;

function build(b: Builder): void {
  const { x0, x1, z0, z1 } = STATION.box;
  const w = x1 - x0;
  const d = z1 - z0;
  b.box('paving@paving', 0, -0.12, 0, 90, 0.1, 70, 0, 1);
  b.box('frame@tiles', 0, -0.05, (z0 + z1) / 2, w, 0.1, d, 0, 1);
  // side walls, the low glass back wall (sill, mullions, beam), the low front wall with the doors
  for (const s of [-1, 1])
    b.box('wall5', s > 0 ? x1 + 0.1 : x0 - 0.1, 1.5, (z0 + z1) / 2, 0.2, 3.0, d + 0.4);
  b.box('stone', 0, 0.3, z0 - 0.1, w + 0.4, 0.6, 0.2);
  b.box('glass', 0, 0.75, z0 - 0.1, w, 0.3, 0.04);
  for (let x = x0; x <= x1 + 0.01; x += 2.2) b.box('post', x, 1.6, z0 - 0.1, 0.08, 3.2, 0.12);
  b.box('post', 0, 3.2, z0 - 0.1, w + 0.4, 0.12, 0.16);
  const l = STATION.door.x - STATION.door.half;
  const r = STATION.door.x + STATION.door.half;
  b.box('wall5', (x0 + l) / 2, 0.2, z1 + 0.1, l - x0 + 0.2, 0.4, 0.2);
  b.box('wall5', (r + x1) / 2, 0.2, z1 + 0.1, x1 - r + 0.2, 0.4, 0.2);
  for (const x of [l, r]) b.box('gold', x, 0.6, z1 + 0.1, 0.1, 1.2, 0.24);
  // the train ticket counter
  counter(b, STATION.ticketCounter, 'roof4', 'stone', 'frame', 1.0);
  for (let i = 0; i < 2; i++)
    b.box(
      'glass',
      STATION.ticketCounter.x0 + 1.4 + i * 2.2,
      1.5,
      STATION.ticketCounter.z1 - 0.05,
      1.8,
      0.9,
      0.03,
    );
  // the platform gates: a row of ticket barriers with lit readers
  const g = STATION.gates;
  for (let i = 0; i <= 4; i++) {
    const x = g.x0 + i * ((g.x1 - g.x0) / 4);
    b.box('stone', x, 0.5, (g.z0 + g.z1) / 2, 0.25, 1.0, g.z1 - g.z0 + 0.3);
    b.box('flat:lamp', x, 1.02, g.z1 + 0.05, 0.16, 0.04, 0.12);
  }
  // the check-in counter with its baggage belt and scale
  counter(b, STATION.checkin, 'frame', 'stone', 'primary', 1.0);
  b.box('post', STATION.checkin.x0 + 0.9, 0.35, STATION.checkin.z1 + 0.35, 0.9, 0.3, 0.6);
  b.box('kerb', STATION.checkin.x0 + 0.9, 0.52, STATION.checkin.z1 + 0.35, 0.8, 0.04, 0.5);
  b.box('post', (STATION.checkin.x0 + STATION.checkin.x1) / 2, 0.55, -5.4, 4.6, 0.1, 0.8);
  // the departures board over the gates, benches
  b.box('post', 1.0, 2.75, -4.9, 4.2, 1.1, 0.12);
  for (let i = 0; i < 4; i++) b.box('flat:lamp', 1.0, 3.1 - i * 0.22, -4.83, 3.8, 0.08, 0.01);
  for (const bn of STATION.benches) {
    slab(b, 'roof4', bn, 0.32, 0.08);
    b.box('roof4', (bn.x0 + bn.x1) / 2, 0.62, bn.z1 - 0.05, bn.x1 - bn.x0, 0.5, 0.08);
    for (const x of [bn.x0 + 0.2, bn.x1 - 0.2])
      b.box('post', x, 0.16, (bn.z0 + bn.z1) / 2, 0.06, 0.32, 0.3);
  }
  pot(b, x0 + 0.6, z1 - 0.6, 1.1);
  pot(b, x1 - 0.6, z1 - 0.6, 1.1);
}

/** Behind the glass: the platform with a train (left), the apron with a plane (right); never walked on. */
function outside(b: Builder): void {
  const z0 = STATION.box.z0;
  // platform and tracks
  b.box('stone@paving', -6, -0.02, z0 - 1.0, 12, 0.14, 1.6, 0, 1);
  b.box('gold', -6, 0.06, z0 - 1.75, 12, 0.01, 0.1);
  b.box('kerb', -6, -0.06, z0 - 3.4, 12, 0.04, 3.2);
  for (let x = -12; x < 0; x += 0.6) b.box('timber', x, -0.02, z0 - 3.4, 0.18, 0.04, 2.0);
  for (const dz of [-0.55, 0.55]) b.box('post', -6, 0.02, z0 - 3.4 + dz, 12, 0.05, 0.06);
  // the train: carriages with windows and a stripe
  b.box('frame', -6, 0.95, z0 - 3.4, 11, 1.7, 1.8);
  b.box('brand', -6, 0.75, z0 - 2.49, 11, 0.16, 0.02);
  for (let i = 0; i < 12; i++) b.box('glass', -11 + i * 0.9, 1.25, z0 - 2.49, 0.6, 0.45, 0.02);
  b.box('frame', -0.6, 0.95, z0 - 3.4, 1.2, 1.5, 1.6);
  // the apron with markings and the plane
  b.box('roof5@cobble', 6, -0.06, z0 - 3.5, 12, 0.04, 5, 0, 1);
  b.box('gold', 6, -0.035, z0 - 3.5, 12, 0.01, 0.12);
  b.box('frame', 6.5, 1.1, z0 - 3.6, 7.0, 1.1, 1.1);
  b.sphere('frame', 3.0, 1.1, z0 - 3.6, 0.6, 0.55, 0.55);
  b.box('glass', 3.15, 1.3, z0 - 3.04, 0.6, 0.18, 0.02);
  b.box('frame', 6.5, 0.9, z0 - 3.6, 2.2, 0.08, 5.0);
  b.box('frame', 9.6, 1.9, z0 - 3.6, 0.9, 1.4, 0.12);
  b.box('primary', 9.6, 2.2, z0 - 3.6, 0.92, 0.5, 0.14);
  for (let i = 0; i < 8; i++) b.box('glass', 4.0 + i * 0.6, 1.3, z0 - 3.04, 0.25, 0.2, 0.02);
  for (const s of [-1, 1]) b.cyl('post', 6.0, 0.0, z0 - 3.6 + s * 0.6, 0.15, 0.5, 10);
}

export const STATION_ART: PlaceArt | null = room
  ? {
      room,
      wallH: VIEW_H,
      figures: {
        seller: figure('female', 'light', 'bun', 'black', 'vest', 'skirt', 'leather'),
        gateStaff: figure('male', 'tan', 'side', 'black', 'jacket', 'pants', 'leather'),
        airStaff: figure('female', 'rosy', 'bun', 'brown', 'shirt', 'skirt', 'leather'),
        guest1: figure('male', 'golden', 'spiky', 'brown', 'hoodie', 'pants', 'sneakers'),
        guest2: figure('female', 'light', 'long', 'black', 'sweater', 'flare', 'boots'),
      },
      walkers: ['you'],
      sitters: ['guest2'],
      crowd: ['guest1', 'guest2'],
      hidden: [],
      fixed: ['seller', 'gateStaff', 'airStaff', 'guest1', 'guest2'],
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
              x: -9.0,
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
              x: 3.0,
              y: 2.3,
              z: -4.75,
              w: 1.6,
              h: 0.5,
              bg: '#2f7a52',
              fg: '#ffffff',
            },
            {
              text: '值机',
              x: 9.6,
              y: 2.6,
              z: -5.7,
              w: 1.4,
              h: 0.55,
              bg: '#a01e18',
              fg: '#ffe7a3',
              border: '#e9b949',
            },
          ],
          font,
        ),
      propGroups: () => ({}),
      characterProps: (who, material) => {
        const g = group(material, (b) => {
          if (who === 'gateStaff') {
            b.cyl('navy', 0, 2.25, 0, 0.42, 0.16, 16);
            b.box('gold', 0, 2.3, 0.4, 0.36, 0.05, 0.12);
          }
          if (who === 'airStaff') b.box('brand', 0, 1.42, 0.2, 0.42, 0.1, 0.12);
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
        move === 'nextMorning' || move === 'weekLater' ? { wait: 2200, fade: true } : {},
    }
  : null;
